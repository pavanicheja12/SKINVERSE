import { INGREDIENTS_LIBRARY } from '../data/ingredients';
import { CURATED_PRODUCTS } from '../data/products';
import type {
  BudgetPreference,
  ChatMessage,
  CuratedProduct,
  FacialObservation,
  FacialView,
  JournalEntry,
  LikelySkinProblem,
  MaskOrTreatmentSuggestion,
  ProductAnalysisResult,
  RealProductSuggestion,
  RoutinePlan,
  RoutineStep,
  ScanQuestionnaire,
  SkinAnalysisReport,
  SkinPerspectiveOption,
  SkinProfile,
  TransformationPhase,
} from '../types/skinverse';

const STORAGE_KEYS = {
  profile: 'skinverse_profile_v1',
  reports: 'skinverse_reports_v1',
  routine: 'skinverse_routine_v1',
  chat: 'skinverse_chat_v1',
  products: 'skinverse_product_analyses_v1',
  journal: 'skinverse_journal_v1',
};

export const ALL_SKIN_CONCERNS = [
  'Acne and blemishes',
  'Dark spots',
  'Hyperpigmentation',
  'Melasma-like pigmentation patterns',
  'Visible pores',
  'Uneven skin tone',
  'Redness',
  'Visible dryness',
  'Oiliness',
  'Fine lines',
  'Wrinkles',
  'Under-eye darkness',
  'Texture irregularities',
  'Acne marks and visible scars',
];

export const DEFAULT_PROFILE: SkinProfile = {
  name: '',
  skinType: 'combination',
  concerns: ['Uneven skin tone', 'Visible pores'],
  ageRange: '25-34',
  sensitivity: 'moderate',
  allergies: [],
  existingRoutine: 'Gentle cleanser and occasional moisturizer',
  currentProducts: '',
  lifestyleHabits: 'Indoor office work, moderate sleep, regular hydration',
  sunExposure: 'moderate',
  environment: 'Temperate urban climate',
  goals: ['Balanced barrier', 'Brighter even tone', 'Daily UV protection'],
  budgetPreference: 'balanced',
  onboardingCompleted: false,
  updatedAt: new Date().toISOString(),
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota overflow silently; callers handle photo sizing carefully.
  }
}

export function loadProfile(): SkinProfile {
  return safeReadJson<SkinProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE);
}

export function saveProfile(profile: SkinProfile): SkinProfile {
  const next = { ...profile, updatedAt: new Date().toISOString() };
  safeWriteJson(STORAGE_KEYS.profile, next);
  return next;
}

export function loadReports(): SkinAnalysisReport[] {
  return safeReadJson<SkinAnalysisReport[]>(STORAGE_KEYS.reports, []);
}

export function saveReport(report: SkinAnalysisReport): SkinAnalysisReport[] {
  const existing = loadReports().filter((r) => r.id !== report.id);
  const next = [report, ...existing].slice(0, 8);
  safeWriteJson(STORAGE_KEYS.reports, next);
  return next;
}

export function clearReportImagesOnly(): SkinAnalysisReport[] {
  const next = loadReports().map((r) => ({ ...r, frontPreviewImage: undefined }));
  safeWriteJson(STORAGE_KEYS.reports, next);
  return next;
}

export function loadRoutine(): RoutinePlan | null {
  return safeReadJson<RoutinePlan | null>(STORAGE_KEYS.routine, null);
}

export function saveRoutine(plan: RoutinePlan): RoutinePlan {
  const next = { ...plan, updatedAt: new Date().toISOString() };
  safeWriteJson(STORAGE_KEYS.routine, next);
  return next;
}

export function loadChatHistory(): ChatMessage[] {
  return safeReadJson<ChatMessage[]>(STORAGE_KEYS.chat, []);
}

export function saveChatHistory(messages: ChatMessage[]): void {
  safeWriteJson(STORAGE_KEYS.chat, messages.slice(-40));
}

export function loadProductAnalyses(): ProductAnalysisResult[] {
  return safeReadJson<ProductAnalysisResult[]>(STORAGE_KEYS.products, []);
}

export function saveProductAnalysis(item: ProductAnalysisResult): ProductAnalysisResult[] {
  const next = [item, ...loadProductAnalyses().filter((p) => p.id !== item.id)].slice(0, 15);
  safeWriteJson(STORAGE_KEYS.products, next);
  return next;
}

export function loadJournalEntries(): JournalEntry[] {
  return safeReadJson<JournalEntry[]>(STORAGE_KEYS.journal, []);
}

export function saveJournalEntries(entries: JournalEntry[]): JournalEntry[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  safeWriteJson(STORAGE_KEYS.journal, sorted);
  return sorted;
}

export function deleteAllLocalSkinData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
}

export async function compressImageToDataUrl(file: Blob, maxWidth = 760, quality = 0.74): Promise<{ dataUrl: string; mimeType: string; base64: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or unreadable image format.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({ dataUrl, mimeType, base64 });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function identifyLikelySkinProblems(
  profile: SkinProfile,
  questionnaire: ScanQuestionnaire
): {
  primaryConclusion: string;
  likelyProblems: LikelySkinProblem[];
  redFlagsDetected: boolean;
  redFlagGuidance: string;
} {
  const rawText = [
    questionnaire.symptomDescription || '',
    questionnaire.recentIrritationOrNewActives || '',
    questionnaire.affectedArea || '',
    questionnaire.durationAndSpread || '',
  ]
    .join(' ')
    .toLowerCase();

  const concerns = new Set([...profile.concerns, ...questionnaire.primaryConcerns]);
  const candidates: Array<{ score: number; problem: Omit<LikelySkinProblem, 'likelihood'> }> = [];

  const pushCandidate = (score: number, problem: Omit<LikelySkinProblem, 'likelihood'>) => {
    if (score > 0) candidates.push({ score, problem });
  };

  // 1. Red flags / Urgent lesion check
  const urgentKeywords = /(bleed|oozing|crust|blister|swell|throat|breath|fever|changing mole|irregular mole|dark streak|black band)/i.test(rawText);

  // 2. Over-exfoliated / Compromised Skin Barrier
  let barrierScore = 0;
  if (questionnaire.stingingWithProducts) barrierScore += 4;
  if (/(sting|burn|tight|peel|over.?exfoliat|acid|retinol|retinoid|tretinoin|sandpaper)/i.test(rawText)) barrierScore += 4;
  if (questionnaire.tightnessOrFlaking === 'severe' || questionnaire.tightnessOrFlaking === 'moderate') barrierScore += 2;
  pushCandidate(barrierScore, {
    patternName: 'Compromised Skin Barrier / Irritant Reaction',
    category: 'Cosmetic Concern',
    whyItMatches:
      'Stinging with everyday cleansers/moisturizers, tightness, flaking, or reactivity after strong actives points toward depleted stratum corneum lipids.',
    commonTriggers: 'Overlapping AHAs/BHAs/retinoids, foaming sulfates, cold dry air, or hot water.',
    actionableNextSteps:
      'Pause all exfoliating acids and retinoids for 2–3 weeks. Use only a gentle non-foaming cleanser, panthenol/ceramide moisturizer, and mineral zinc oxide sunscreen.',
    seeDermatologistWhen: 'If skin cracks, oozes, blisters, or burns persistently despite stopping actives for 14 days.',
  });

  // 3. Hormonal / Inflammatory Jawline Acne vs Comedonal Acne
  let acneInflamScore = 0;
  if (questionnaire.breakoutFrequency === 'persistent') acneInflamScore += 5;
  if (questionnaire.breakoutFrequency === 'frequent') acneInflamScore += 3;
  if (/(cyst|nodule|painful|tender|jawline|chin|deep bump|pustule|hormon)/i.test(rawText)) acneInflamScore += 4;
  if (concerns.has('Acne and blemishes')) acneInflamScore += 2;
  pushCandidate(acneInflamScore, {
    patternName: /(jawline|chin|cyst|nodule|hormon)/i.test(rawText)
      ? 'Inflammatory / Hormonal-Pattern Acne'
      : 'Inflammatory Papulopustular Acne',
    category: 'Possible Medical Condition',
    whyItMatches:
      'Recurring red, tender, or deeper follicular bumps—especially along the lower cheeks, chin, or jawline—are characteristic of inflammatory acne.',
    commonTriggers: 'Follicular sebum buildup, Cutibacterium acnes inflammation, hormonal fluctuations, or friction.',
    actionableNextSteps:
      'Avoid picking or squeezing lesions. Use a gentle cleanser plus one targeted non-prescription active (e.g., 2.5% benzoyl peroxide wash in AM or adapalene/retinol at PM—never stacked simultaneously).',
    seeDermatologistWhen: 'Deep painful cysts, nodules leaving indented scars, or no improvement after 8–12 weeks.',
  });

  let comedoneScore = 0;
  if (/(blackhead|whitehead|clogged|closed comedone|tiny bump|texture|congestion|t-zone)/i.test(rawText)) comedoneScore += 4;
  if (concerns.has('Visible pores') || concerns.has('Texture irregularities')) comedoneScore += 2;
  if (questionnaire.breakoutFrequency === 'occasional') comedoneScore += 1;
  pushCandidate(comedoneScore, {
    patternName: 'Comedonal Congestion (Blackheads & Closed Comedones)',
    category: 'Cosmetic Concern',
    whyItMatches: 'Small non-inflamed bumps, clogged pores, or bumpy texture without deep pain typically reflect follicular keratin/sebum plugs.',
    commonTriggers: 'Excess sebum, sticky dead corneocytes, or rich comedogenic balms/oils.',
    actionableNextSteps: 'Introduce 0.5%–2% salicylic acid (BHA) 2–3 evenings per week and lightweight non-comedogenic hydration.',
    seeDermatologistWhen: 'If uniform itchy bumps along the hairline fail to respond to BHA (could be yeast folliculitis).',
  });

  // 4. Rosacea-Prone Flushing
  let rosaceaScore = 0;
  if (/(flush|rosacea|broken capillar|blood vessel|blush|spicy|heat|central cheek|nose red)/i.test(rawText)) rosaceaScore += 5;
  if (concerns.has('Redness') && (profile.sensitivity === 'high' || profile.sensitivity === 'reactive')) rosaceaScore += 3;
  pushCandidate(rosaceaScore, {
    patternName: 'Rosacea-Prone Neurovascular Redness',
    category: 'Possible Medical Condition',
    whyItMatches: 'Frequent central facial flushing, heat/food triggers, and heightened stinging reactivity point toward rosacea-spectrum sensitivity.',
    commonTriggers: 'UV rays, heat, spicy foods, alcohol, wind, menthol, and harsh scrubs.',
    actionableNextSteps: 'Switch to zinc oxide mineral SPF 30–50+, lukewarm rinses, and soothing azelaic acid (10% OTC) or 2%–5% niacinamide.',
    seeDermatologistWhen: 'Persistent central redness with bumps, nasal thickening, or gritty/watery eye irritation (ocular rosacea).',
  });

  // 5. Seborrheic Dermatitis
  let sebDermScore = 0;
  if (/(eyebrow|nose crease|nasolabial|greasy|yellow scale|dandruff|scalp|hairline|beard)/i.test(rawText)) sebDermScore += 5;
  pushCandidate(sebDermScore, {
    patternName: 'Seborrheic Dermatitis Pattern',
    category: 'Possible Medical Condition',
    whyItMatches: 'Flaking, redness, or greasy scale concentrated around the eyebrows, nose creases, hairline, or scalp strongly aligns with seborrheic sensitivity.',
    commonTriggers: 'Skin yeast (Malassezia) lipid sensitivity, cold weather, stress, and heavy plant oils.',
    actionableNextSteps: 'Cleanse gently; avoid feeding Malassezia with heavy olive/coconut oils and evaluate medicated zinc pyrithione or ketoconazole washes if scalp is involved.',
    seeDermatologistWhen: 'Thick stubborn scaling or uncertainty distinguishing seborrheic dermatitis from psoriasis.',
  });

  // 6. Superficial Fungal / Ringworm Pattern
  let fungalScore = 0;
  if (/(ring|circular|annular|raised border|athlete|fungal|jock|groin|tinea|itchy patch)/i.test(rawText)) fungalScore += 6;
  pushCandidate(fungalScore, {
    patternName: 'Suspected Superficial Fungal Pattern (Tinea / Yeast)',
    category: 'Possible Medical Condition',
    whyItMatches: 'Ring-shaped itchy scaly patches with clearer centers and active outer edges or chest/back discolored spots suggest a superficial fungal imbalance.',
    commonTriggers: 'Warm moisture, sweat occlusion, gym contact, or shared damp surfaces.',
    actionableNextSteps: 'Keep the area clean, dry, and breathable. Do NOT apply over-the-counter hydrocortisone cream, which can mask symptoms and worsen fungal spread.',
    seeDermatologistWhen: 'Promptly for confirmation (e.g., KOH prep) and targeted antifungal therapy, especially on the scalp or nails.',
  });

  // 7. Eczema / Allergic Contact Dermatitis
  let eczemaScore = 0;
  if (/(itch|eczema|eyelid|crease|elbow|knee|rash|allergy|fragrance|new product|hives|patch)/i.test(rawText)) eczemaScore += 4;
  if (profile.skinType === 'dry' && questionnaire.tightnessOrFlaking === 'severe') eczemaScore += 2;
  pushCandidate(eczemaScore, {
    patternName: 'Eczema or Contact Dermatitis Reaction',
    category: 'Possible Medical Condition',
    whyItMatches: 'Itchy, dry, red, or scaly patches—particularly around eyelids, neck, or areas exposed to fragranced products—point toward atopic or contact dermatitis.',
    commonTriggers: 'Fragrance/Parfum, essential oils, harsh preservatives, nickel, or dry winter humidity.',
    actionableNextSteps: 'Stop any newly added cosmetics immediately. Use bland fragrance-free ceramide ointment/cream and lukewarm water.',
    seeDermatologistWhen: 'Spreading rashes, yellow crusting, sleep-disrupting itch, or persistent eyelid dermatitis needing formal patch testing.',
  });

  // 8. Post-Inflammatory Hyperpigmentation & Melasma-like Patterns
  let pigmentScore = 0;
  if (concerns.has('Dark spots') || concerns.has('Hyperpigmentation') || concerns.has('Acne marks and visible scars')) pigmentScore += 3;
  if (/(dark spot|brown spot|post-acne|mark|pigment|uneven)/i.test(rawText)) pigmentScore += 3;
  if (concerns.has('Melasma-like pigmentation patterns') || /(melasma|upper lip|symmetrical|cheek patch|pregnancy)/i.test(rawText)) pigmentScore += 4;
  pushCandidate(pigmentScore, {
    patternName:
      concerns.has('Melasma-like pigmentation patterns') || /(melasma|upper lip|symmetrical)/i.test(rawText)
        ? 'Melasma-Like Pattern / Photo-Pigmentation'
        : 'Post-Inflammatory Hyperpigmentation (PIH) & Sun Spots',
    category: 'Cosmetic Concern',
    whyItMatches: 'Flat tan, brown, or gray patches following healed breakouts or clustered on sun-exposed cheeks/forehead/upper lip reflect localized melanin overproduction.',
    commonTriggers: 'UVA/UVB + visible blue light, heat, inflammation from picking pimples, or hormonal shifts.',
    actionableNextSteps: 'Wear Broad-Spectrum SPF 30–50+ daily (ideally iron-oxide tinted) and introduce gentle brighteners like niacinamide, alpha arbutin, or azelaic acid.',
    seeDermatologistWhen: 'Any changing, asymmetrical, multicolored, or bleeding spot—or stubborn melasma needing prescription care.',
  });

  // 9. Dehydration / Photoaging Baseline fallback
  if (candidates.length === 0) {
    pushCandidate(2, {
      patternName:
        profile.skinType === 'oily' || profile.skinType === 'combination'
          ? 'Sebum Imbalance & Pore Congestion Baseline'
          : profile.skinType === 'dry'
            ? 'Epidermal Dehydration & Lipid Deficit'
            : 'Mild Tonal Unevenness & Preventive Barrier Care',
      category: 'Cosmetic Concern',
      whyItMatches: `Derived from your ${profile.skinType} baseline, ${profile.sensitivity} sensitivity, and selected concerns without acute rash flags.`,
      commonTriggers: 'Daily UV exposure, seasonal humidity shifts, or inconsistent gentle cleansing and SPF.',
      actionableNextSteps: 'Maintain a steady 4-step AM/PM routine centered on gentle cleansing, ceramides, targeted hydration/tone support, and daily SPF 30+.',
      seeDermatologistWhen: 'For annual skin checks or any new, changing, or symptomatic skin lesion.',
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  const topThree = candidates.slice(0, 3);
  const likelyProblems: LikelySkinProblem[] = topThree.map((item, idx) => ({
    ...item.problem,
    likelihood: idx === 0 ? 'Primary Match' : idx === 1 ? 'Possible Contributor' : 'Differential to Rule Out',
  }));

  const top = likelyProblems[0];
  const primaryConclusion = `Based on your ${
    questionnaire.symptomDescription?.trim() ? 'described symptoms, location, and questionnaire' : 'skin profile and questionnaire'
  }, the most likely pattern is ${top.patternName} (${top.category}). ${top.whyItMatches} Note: This is an educational differential assessment—not a formal medical diagnosis.`;

  return {
    primaryConclusion,
    likelyProblems,
    redFlagsDetected: urgentKeywords,
    redFlagGuidance: urgentKeywords
      ? 'Warning signs detected (bleeding, blistering, oozing, swelling, fever, or changing mole/nail streak). Pause active skincare products and seek prompt in-person evaluation by a dermatologist or physician.'
      : 'No urgent emergency keywords detected in your notes. Always have changing moles, non-healing sores, or worsening rashes examined in person by a dermatologist.',
  };
}

export function buildQuestionnaireEstimateReport(
  profile: SkinProfile,
  questionnaire: ScanQuestionnaire,
  viewsAnalyzed: FacialView[],
  frontPreviewImage?: string
): SkinAnalysisReport {
  const concernsSet = new Set([...profile.concerns, ...questionnaire.primaryConcerns]);
  const hasAcne =
    concernsSet.has('Acne and blemishes') ||
    questionnaire.breakoutFrequency === 'frequent' ||
    questionnaire.breakoutFrequency === 'persistent';
  const hasDryness =
    profile.skinType === 'dry' ||
    concernsSet.has('Visible dryness') ||
    questionnaire.tightnessOrFlaking === 'moderate' ||
    questionnaire.tightnessOrFlaking === 'severe';
  const hasOily =
    profile.skinType === 'oily' ||
    profile.skinType === 'combination' ||
    concernsSet.has('Oiliness') ||
    questionnaire.middayShine !== 'matte';
  const hasRedness =
    concernsSet.has('Redness') ||
    profile.sensitivity === 'high' ||
    profile.sensitivity === 'reactive' ||
    questionnaire.stingingWithProducts;
  const hasPigment =
    concernsSet.has('Dark spots') ||
    concernsSet.has('Hyperpigmentation') ||
    concernsSet.has('Melasma-like pigmentation patterns');
  const hasAging =
    concernsSet.has('Fine lines') ||
    concernsSet.has('Wrinkles') ||
    profile.ageRange === '35-44' ||
    profile.ageRange === '45-54' ||
    profile.ageRange === '55+';

  const observations: FacialObservation[] = [
    {
      characteristic: 'Acne and blemishes',
      region: 'jawline',
      xPercent: 64,
      yPercent: 72,
      severityLevel:
        questionnaire.breakoutFrequency === 'persistent'
          ? 'Prominent'
          : hasAcne
            ? 'Moderate'
            : 'Minimal',
      whatIsVisible: hasAcne
        ? 'Assessment indicates active or recurring follicular blemishes along congestion-prone facial zones.'
        : 'Reported breakouts are minimal or infrequent based on your assessment.',
      possibleExplanations: 'Follicular sebum buildup, sticky keratinocyte shedding, friction, or hormonal cycle shifts.',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Use a gentle pH-balanced cleanser and avoid picking lesions. Introduce one targeted BHA or gentle retinoid slowly if tolerated.',
      seekProfessionalWhen: 'Deep painful cysts, nodules, scarring, or no improvement after 8–12 weeks.',
    },
    {
      characteristic: 'Dark spots',
      region: 'cheeks',
      xPercent: 30,
      yPercent: 56,
      severityLevel: concernsSet.has('Dark spots') ? 'Moderate' : 'Minimal',
      whatIsVisible: concernsSet.has('Dark spots')
        ? 'Flagged localized dark spots over sun-exposed cheek zones.'
        : 'No primary localized dark spots flagged in your assessment.',
      possibleExplanations: 'Post-inflammatory melanin deposition after blemishes or cumulative UVA exposure.',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Apply broad-spectrum SPF 30–50+ every morning alongside gentle niacinamide or alpha arbutin.',
      seekProfessionalWhen: 'Any spot changing shape, color, border, size, or bleeding.',
    },
    {
      characteristic: 'Hyperpigmentation',
      region: 'cheeks',
      xPercent: 71,
      yPercent: 55,
      severityLevel: hasPigment ? 'Moderate' : 'Minimal',
      whatIsVisible: hasPigment
        ? 'Reported uneven melanin patches consistent with post-blemish or UV-driven hyperpigmentation.'
        : 'Minimal pigment unevenness reported.',
      possibleExplanations: 'Melanocyte stimulation following inflammation, UV exposure, or harsh exfoliant irritation.',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Prioritize daily tinted iron-oxide sunscreen and non-irritating tyrosinase regulators.',
      seekProfessionalWhen: 'Rapidly spreading dark patches or uncertainty about lesion type.',
    },
    {
      characteristic: 'Melasma-like pigmentation patterns',
      region: 'forehead',
      xPercent: 48,
      yPercent: 25,
      severityLevel: concernsSet.has('Melasma-like pigmentation patterns') ? 'Moderate' : 'Minimal',
      whatIsVisible: concernsSet.has('Melasma-like pigmentation patterns')
        ? 'Symmetrical patchy pigment noted on forehead/cheek distribution.'
        : 'Not reported as a primary concern in your assessment.',
      possibleExplanations: 'UV, visible light, heat, and hormonal influences stimulating deeper dermal/epidermal melanin.',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Strict daily tinted mineral SPF + shade/hat habits; avoid aggressive high-heat peels that trigger rebound.',
      seekProfessionalWhen: 'Symmetrical persistent patches needing prescription medical evaluation.',
    },
    {
      characteristic: 'Visible pores',
      region: 'nose',
      xPercent: 50,
      yPercent: 53,
      severityLevel: concernsSet.has('Visible pores') || hasOily ? 'Moderate' : 'Mild',
      whatIsVisible: 'Central nasal and medial-cheek follicular openings correlate with reported T-zone oil output.',
      possibleExplanations: 'Genetically determined follicle size, sebum elasticity loss, or trapped oxidized sebum.',
      confidence: 'Low',
      suggestedNextSteps: 'Niacinamide (2%–5%) and gentle twice-weekly BHA help keep pores clearer and visually refined.',
      seekProfessionalWhen: 'Pores accompanied by firm pearly rolled borders or bleeding bumps.',
    },
    {
      characteristic: 'Uneven skin tone',
      region: 'overall',
      xPercent: 50,
      yPercent: 41,
      severityLevel: concernsSet.has('Uneven skin tone') ? 'Moderate' : 'Mild',
      whatIsVisible: 'Overall tonal variance estimated from sun habits and reported pigment/redness history.',
      possibleExplanations: 'Mix of UV exposure, mild barrier redness, and fading post-blemish marks.',
      confidence: 'Low',
      suggestedNextSteps: 'Pair morning Vitamin C (or niacinamide if sensitive) with daily sunscreen.',
      seekProfessionalWhen: 'Sudden blotchy color changes or rough scaly patches on sun-exposed skin.',
    },
    {
      characteristic: 'Redness',
      region: 'cheeks',
      xPercent: 34,
      yPercent: 61,
      severityLevel: hasRedness ? 'Moderate' : 'Minimal',
      whatIsVisible: hasRedness
        ? 'Self-reported flushing, reactive stinging, or barrier redness across central cheeks.'
        : 'Low reported redness or reactive flushing.',
      possibleExplanations: 'Sensitive neurovascular reactivity, rosacea tendency, or over-exfoliated stratum corneum.',
      confidence: 'Low',
      suggestedNextSteps: 'Use fragrance-free ceramide + panthenol care, lukewarm water, and zinc-oxide mineral SPF.',
      seekProfessionalWhen: 'Persistent central flushing with acne-like bumps, eye irritation, or broken vessels.',
    },
    {
      characteristic: 'Visible dryness',
      region: 'cheeks',
      xPercent: 67,
      yPercent: 63,
      severityLevel: hasDryness ? 'Moderate' : 'Minimal',
      whatIsVisible: hasDryness
        ? 'Reported tightness, flaking, or dry outer-cheek texture.'
        : 'Hydration levels appear generally balanced per questionnaire.',
      possibleExplanations: 'Low environmental humidity, surfactant stripping, or insufficient lipid-rich moisturizer.',
      confidence: 'Low',
      suggestedNextSteps: 'Layer hyaluronic acid on damp skin sealed immediately with a ceramide moisturizer.',
      seekProfessionalWhen: 'Cracking, bleeding, weeping, or intensely itchy plaques (possible eczema).',
    },
    {
      characteristic: 'Oiliness',
      region: 't_zone',
      xPercent: 52,
      yPercent: 34,
      severityLevel: questionnaire.middayShine === 'all_over' ? 'Prominent' : hasOily ? 'Moderate' : 'Minimal',
      whatIsVisible:
        questionnaire.middayShine !== 'matte'
          ? 'Estimated excess surface sebum across forehead, nose, and T-zone.'
          : 'Low sebum shine reported.',
      possibleExplanations: 'Active sebaceous output or dehydration triggering compensatory surface oil.',
      confidence: 'Low',
      suggestedNextSteps: 'Gentle amino-acid cleanser, lightweight oil-free gel moisturizer, and niacinamide.',
      seekProfessionalWhen: 'Sudden severe seborrhea with greasy yellow scaling around eyebrows/nose (seborrheic dermatitis).',
    },
    {
      characteristic: 'Fine lines',
      region: 'under_eye',
      xPercent: 36,
      yPercent: 46,
      severityLevel: hasAging || hasDryness ? 'Mild' : 'Minimal',
      whatIsVisible: 'Delicate periorbital and forehead micro-creases influenced by expression, hydration, and UV history.',
      possibleExplanations: 'Surface dehydration plus gradual collagen thinning over time.',
      confidence: 'Low',
      suggestedNextSteps: 'Hydrating peptides + ceramide cream around orbital bone and daily broad-spectrum SPF.',
      seekProfessionalWhen: 'If considering prescription-strength retinoids or targeted dermatologic procedures.',
    },
    {
      characteristic: 'Wrinkles',
      region: 'forehead',
      xPercent: 55,
      yPercent: 21,
      severityLevel: concernsSet.has('Wrinkles') ? 'Moderate' : 'Minimal',
      whatIsVisible: concernsSet.has('Wrinkles')
        ? 'Static expression lines noted in your skincare profile and concerns.'
        : 'Minimal deeper static wrinkling indicated.',
      possibleExplanations: 'Cumulative UV collagen remodeling and repeated facial muscle movement.',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Daily SPF 30–50+ plus a gradual nighttime retinoid (if tolerated and not pregnant).',
      seekProfessionalWhen: 'If sun-damaged spots feel persistently rough, crusty, or scaly.',
    },
    {
      characteristic: 'Under-eye darkness',
      region: 'under_eye',
      xPercent: 62,
      yPercent: 46,
      severityLevel: concernsSet.has('Under-eye darkness') ? 'Moderate' : 'Minimal',
      whatIsVisible: concernsSet.has('Under-eye darkness')
        ? 'Periorbital shadowing or tonal darkness reported under the lower eyelids.'
        : 'Not flagged as a prominent concern.',
      possibleExplanations: 'Thin orbital skin showing underlying vessels, tear-trough anatomical shadow, allergy rubbing, or pigment.',
      confidence: 'Low',
      suggestedNextSteps: 'Gentle hydrating eye/face lotion, avoid rubbing eyes, and protect under-eyes with gentle mineral SPF.',
      seekProfessionalWhen: 'Sudden asymmetric swelling, itching, or scaly eczema-like eyelid rash.',
    },
    {
      characteristic: 'Texture irregularities',
      region: 'jawline',
      xPercent: 35,
      yPercent: 72,
      severityLevel: concernsSet.has('Texture irregularities') ? 'Moderate' : 'Mild',
      whatIsVisible: 'Surface roughness or tiny closed comedones estimated from exfoliation and dryness responses.',
      possibleExplanations: 'Uneven corneocyte turnover, mild dehydration, or sub-surface congestion.',
      confidence: 'Low',
      suggestedNextSteps: 'Choose one gentle chemical exfoliant (lactic acid for dry skin, salicylic for oily) 1–2 nights weekly.',
      seekProfessionalWhen: 'Rough crusted patches that do not soften with moisturizing or return persistently.',
    },
    {
      characteristic: 'Acne marks and visible scars',
      region: 'cheeks',
      xPercent: 68,
      yPercent: 66,
      severityLevel: concernsSet.has('Acne marks and visible scars') ? 'Moderate' : 'Minimal',
      whatIsVisible: concernsSet.has('Acne marks and visible scars')
        ? 'Post-blemish pink/brown marks or textural divots flagged in your profile.'
        : 'No significant post-acne scarring reported.',
      possibleExplanations: 'Post-inflammatory erythema/pigmentation (flat marks) vs dermal collagen remodeling (indented scars).',
      confidence: 'Uncertain',
      suggestedNextSteps: 'Flat marks fade gradually with azelaic acid, niacinamide, and strict SPF; indented scars need in-clinic evaluation.',
      seekProfessionalWhen: 'Depressed or raised keloid scars—topical creams cannot rebuild deep dermal scar architecture alone.',
    },
  ];

  const problemAnalysis = identifyLikelySkinProblems(profile, questionnaire);
  const friendlyExtras = buildFriendlySkinGuidance(profile, problemAnalysis.likelyProblems, questionnaire);

  return {
    id: `rep_${Date.now()}`,
    source: 'questionnaire_estimate',
    analyzedAt: new Date().toISOString(),
    summary: `Friendly Symptom & Skin Assessment tailored to your ${profile.skinType} skin, ${profile.sensitivity} sensitivity, and personal goals.`,
    friendlyNote: friendlyExtras.friendlyNote,
    primaryConclusion: problemAnalysis.primaryConclusion,
    likelyProblems: problemAnalysis.likelyProblems,
    followUpQuestions: friendlyExtras.followUpQuestions,
    perspectivesAndOptions: friendlyExtras.perspectivesAndOptions,
    realProductSuggestions: friendlyExtras.realProductSuggestions,
    masksAndTreatments: friendlyExtras.masksAndTreatments,
    womenTransformationRoadmap: friendlyExtras.womenTransformationRoadmap,
    lightingQualityNote:
      'Scan-optional / local friendly assessment mode: indicators reflect your reported symptoms and profile alongside curated cosmetic science.',
    redFlagsDetected: problemAnalysis.redFlagsDetected,
    redFlagGuidance: problemAnalysis.redFlagGuidance,
    viewsAnalyzed: viewsAnalyzed.length > 0 ? viewsAnalyzed : [],
    observations,
    frontPreviewImage,
  };
}

export function buildFriendlySkinGuidance(
  profile: SkinProfile,
  likelyProblems: LikelySkinProblem[],
  questionnaire?: ScanQuestionnaire
): {
  friendlyNote: string;
  followUpQuestions: string[];
  perspectivesAndOptions: SkinPerspectiveOption[];
  realProductSuggestions: RealProductSuggestion[];
  masksAndTreatments: MaskOrTreatmentSuggestion[];
  womenTransformationRoadmap: TransformationPhase[];
} {
  const firstName = profile.name?.trim() ? profile.name.trim() : 'friend';
  const topPattern = likelyProblems[0]?.patternName || `${profile.skinType} skin balance`;
  const isSensitive = profile.sensitivity === 'high' || profile.sensitivity === 'reactive' || profile.skinType === 'sensitive';
  const isOily = profile.skinType === 'oily' || profile.skinType === 'combination';
  const hasAcne =
    profile.concerns.includes('Acne and blemishes') ||
    questionnaire?.breakoutFrequency === 'frequent' ||
    questionnaire?.breakoutFrequency === 'persistent' ||
    /acne|comedon|bump/i.test(topPattern);
  const hasPigment =
    profile.concerns.includes('Dark spots') ||
    profile.concerns.includes('Hyperpigmentation') ||
    profile.concerns.includes('Melasma-like pigmentation patterns') ||
    /pigment|melasma/i.test(topPattern);

  const friendlyNote = `Hi ${firstName}! First, take a deep breath—skin fluctuates, and almost every concern you noticed here responds beautifully to steady, gentle care rather than harsh overnight fixes. Based on everything you shared, what stands out most is ${topPattern}. Let's walk through all the perspectives together, look at real products and weekly masks that match your ${profile.skinType} skin, and map out a realistic 12-week transformation you can actually enjoy keeping up with.`;

  const followUpQuestions = [
    'Does your skin feel tight or slightly stingy right after washing with your current cleanser?',
    'Do breakouts, redness, or dark patches notice any monthly rhythm around your hormonal cycle, stress, or sun exposure?',
    'Which step feels hardest to stay consistent with right now—cleansing at night, soothing treatments, or morning sunscreen?',
  ];

  const perspectivesAndOptions: SkinPerspectiveOption[] = [
    {
      perspectiveTitle: 'Option A · Gentle Barrier-First Path (Lowest Risk)',
      guidance:
        'Strip back to a non-stripping cleanser, panthenol/ceramide moisturizer, and mineral zinc oxide sunscreen for 2–3 weeks. Calm barriers naturally reduce redness, rebound oiliness, and post-blemish marks.',
    },
    {
      perspectiveTitle: 'Option B · Targeted Cosmetic Actives Path',
      guidance: hasAcne
        ? 'Keep morning calming (Niacinamide + SPF) and introduce a single evening pore treatment—either 2% Salicylic Acid (2x/week) OR Differin Adapalene 0.1% (2–3x/week), never stacked on the same night.'
        : hasPigment
          ? 'Pair daytime Vitamin C or Azelaic Acid under tinted Broad-Spectrum SPF 46–50 to halt UV darkening while slowly fading stubborn spots over 8–12 weeks.'
          : 'Add a hydrating serum (Hyaluronic Acid or Peptides) under ceramides plus mild 5% lactic acid once weekly for smooth radiance.',
    },
    {
      perspectiveTitle: 'Option C · Women’s Hormonal, Cycle & Lifestyle View',
      guidance:
        'Fluctuations in estrogen, progesterone, cortisol (stress/poor sleep), and heat directly influence oil glands, jawline breakouts, and melasma pigment. Gentle pre-period pore care + consistent sleep & stress recovery make topicals work twice as well.',
    },
    {
      perspectiveTitle: 'Option D · Medical & In-Clinic Perspective',
      guidance:
        'If OTC skincare shows little change after 8–12 weeks—or if you notice painful deep nodules, expanding scaly rings, persistent central eye flushing, or changing moles—a board-certified dermatologist can offer prescription options and formal skin exams.',
    },
  ];

  const realProductSuggestions: RealProductSuggestion[] = [
    {
      category: 'Daily Cleanser',
      brandAndName: isOily && !isSensitive ? 'La Roche-Posay Toleriane Purifying Foaming Cleanser' : 'CeraVe Hydrating Facial Cleanser',
      whyItFits:
        isOily && !isSensitive
          ? 'Gently lifts excess oil and sunscreen with amino-acid surfactants, niacinamide, and ceramide NP.'
          : 'Cleanses comfortably with 3 ceramides and hyaluronic acid without stripping delicate barrier lipids.',
      howToUse: 'Massage onto lukewarm damp skin for 30 seconds morning and night; pat dry softly.',
      priceTier: '$16–$18 (Budget / Pharmacy)',
    },
    {
      category: 'Targeted Daily Treatment',
      brandAndName: isSensitive || hasPigment
        ? 'The Ordinary Azelaic Acid Suspension 10%'
        : hasAcne
          ? "Paula's Choice Skin Perfecting 2% BHA Liquid Exfoliant"
          : 'The Ordinary Niacinamide 10% + Zinc 1%',
      whyItFits: isSensitive || hasPigment
        ? 'Calms reactive redness, reduces blemish-causing bacteria, and visibly brightens uneven marks gently.'
        : hasAcne
          ? 'Oil-soluble salicylic acid clears congested pores and smooths bumpy texture.'
          : 'Balances T-zone shine, minimizes pore appearance, and reinforces barrier strength.',
      howToUse: isSensitive || hasPigment
        ? 'Apply a thin pea-sized layer once daily or 3–4 nights/week before moisturizer.'
        : 'Use 2–3 evenings per week only—avoid layering on the exact same night as retinoids.',
      priceTier: '$6–$35',
    },
    {
      category: 'Barrier Moisturizer',
      brandAndName: 'Vanicream Daily Facial Moisturizer (Squalane + 5 Ceramides)',
      whyItFits: 'Fragrance-free, non-comedogenic lotion that locks in hydration without clogging pores or stinging.',
      howToUse: 'Smooth over slightly damp skin every morning and evening.',
      priceTier: '$15 (Budget / Sensitive-Safe)',
    },
    {
      category: 'Daily Sunscreen (Non-Negotiable)',
      brandAndName: 'EltaMD UV Clear Broad-Spectrum SPF 46',
      whyItFits: 'Lightweight zinc oxide hybrid SPF infused with calming niacinamide—ideal for acne-, redness-, and pigment-prone skin.',
      howToUse: 'Apply two finger-lengths every morning after moisturizer; reapply outdoors every 2 hours.',
      priceTier: '$43',
    },
  ];

  const masksAndTreatments: MaskOrTreatmentSuggestion[] = [
    {
      name: isOily && !isSensitive
        ? 'Innisfree Super Volcanic Pore Clay Mask (Kaolin & Bentonite)'
        : 'La Roche-Posay Cicaplast Baume B5+ (Overnight Recovery Mask)',
      frequency: isOily && !isSensitive ? '1 evening per week (T-zone only, 10 mins)' : '2–3 nights per week as a thin sleeping layer',
      benefit: isOily && !isSensitive
        ? 'Draws out surface sebum congestion around nose and chin without harsh fragrance.'
        : '5% panthenol + madecassoside deeply calms redness, flaking, and sensitized cheeks overnight.',
      caution: isOily && !isSensitive
        ? 'Rinse before clay dries rock-hard/cracks so you do not dehydrate cheeks.'
        : 'Apply thinly over dry/irritated zones rather than thick occlusion over active retinoids.',
    },
    {
      name: hasAcne
        ? 'Differin Adapalene Gel 0.1% (Targeted Evening Retinoid Treatment)'
        : 'Bioderma Hydrabio Moisturising Mask (Weekly Hydration Boost)',
      frequency: hasAcne ? 'Start 2 nights/week (non-exfoliant nights)' : '1–2 evenings per week for 15 minutes',
      benefit: hasAcne
        ? 'Normalizes pore lining turnover to prevent future breakouts and gradually smooth post-acne texture.'
        : 'Replenishes dehydrated fine lines and restores bouncy comfort.',
      caution: hasAcne
        ? 'Skip during pregnancy or breastfeeding; pair with daily SPF and buffer with moisturizer.'
        : 'Contains mild parfum—patch test behind ear first if highly fragrance-sensitive.',
    },
    {
      name: 'Timeless 20% Vitamin C + E Ferulic (or Gentle Derivative for Sensitive Skin)',
      frequency: 'Mornings under sunscreen (or alternate mornings)',
      benefit: 'Boosts daytime UV antioxidant shield and helps brighten stubborn dark spots.',
      caution: 'Keep separate from benzoyl peroxide; store cool and discard if serum turns dark rust-brown.',
    },
  ];

  const womenTransformationRoadmap: TransformationPhase[] = [
    {
      phase: 'Weeks 1–2 · Calm & Reset Your Barrier',
      focus: 'Stop irritation cycles and lock in moisture',
      dailyAction:
        'Simplify to gentle cleanser + ceramide moisturizer + daily SPF 30–50+. Patch test any new product behind your ear for 48 hours and pause overlapping scrubs or acids.',
    },
    {
      phase: 'Weeks 3–6 · Introduce One Targeted Treatment & Weekly Mask',
      focus: 'Steady cellular balance without overwhelming skin',
      dailyAction:
        'Add one evening corrector (Azelaic Acid, BHA, or gentle Retinoid 2–3x/week) plus one weekly soothing or T-zone clay mask. Track hydration and cycle flare notes in your journal.',
    },
    {
      phase: 'Weeks 7–12 · Visible Clarity, Tone & Radiance',
      focus: 'Full epidermal renewal cycle (28–56+ days)',
      dailyAction:
        'Consistent morning antioxidants + sunscreen prevent dark marks from rebounding while evening care smooths texture. Compare natural-light check-in photos taken in matching window light.',
    },
    {
      phase: 'Ongoing Woman’s Glow Habits · Inside & Out',
      focus: 'Hormone, sleep, nutrition & stress harmony',
      dailyAction:
        'Change pillowcases twice weekly, cleanse gently after workouts, support sleep (7–8h) to lower cortisol flares, never pick blemishes, and partner with a dermatologist if stubborn cysts or changing spots persist.',
    },
  ];

  return {
    friendlyNote,
    followUpQuestions,
    perspectivesAndOptions,
    realProductSuggestions,
    masksAndTreatments,
    womenTransformationRoadmap,
  };
}

export function buildPersonalizedRoutine(profile: SkinProfile, latestReport: SkinAnalysisReport | null): RoutinePlan {
  const isSensitive = profile.sensitivity === 'high' || profile.sensitivity === 'reactive' || profile.skinType === 'sensitive';
  const isOily = profile.skinType === 'oily' || profile.skinType === 'combination';
  const isDry = profile.skinType === 'dry';
  const concerns = new Set(profile.concerns);
  if (latestReport) {
    latestReport.observations
      .filter((o) => o.severityLevel === 'Moderate' || o.severityLevel === 'Prominent')
      .forEach((o) => concerns.add(o.characteristic));
  }

  const wantsPigmentHelp =
    concerns.has('Dark spots') ||
    concerns.has('Hyperpigmentation') ||
    concerns.has('Melasma-like pigmentation patterns') ||
    concerns.has('Uneven skin tone') ||
    concerns.has('Acne marks and visible scars');
  const wantsAcneHelp = concerns.has('Acne and blemishes') || concerns.has('Visible pores');
  const wantsAntiAging = concerns.has('Fine lines') || concerns.has('Wrinkles');
  const wantsRednessCalm = concerns.has('Redness') || isSensitive;

  const amCleanser: RoutineStep = {
    id: 'am-cleanser',
    slot: 'Morning Step 1',
    productType: isDry || isSensitive ? 'Non-foaming Hydrating Cleanser (or lukewarm water rinse)' : 'Gentle Amino-Acid Gel Cleanser',
    recommendedActives: ['Glycerin', 'Ceramides', 'Panthenol'],
    whyChosen: isDry || isSensitive
      ? 'Preserves natural barrier lipids overnight without stripping fragile moisture.'
      : 'Removes overnight sebum buildup comfortably without squeaky tightness.',
    howToApply: 'Massage onto lukewarm damp skin for 20–30 seconds, rinse gently, and pat dry with a clean towel.',
    frequency: 'Daily (Morning)',
    whatToAvoid: 'Hot water, abrasive scrub beads, and high-pH bar soaps.',
    expectedTimeline: 'Immediate comfort and reduced post-wash tightness within days.',
  };

  const amSerum: RoutineStep = {
    id: 'am-treatment',
    slot: 'Morning Step 2',
    productType: wantsRednessCalm
      ? 'Soothing Barrier & Redness Serum'
      : wantsPigmentHelp
        ? 'Antioxidant Brightening Serum'
        : isOily
          ? 'Oil-Balancing Niacinamide Serum'
          : 'Humectant Hydration Serum',
    recommendedActives: wantsRednessCalm
      ? ['Niacinamide (2%–5%)', 'Panthenol', 'Azelaic Acid (10%)']
      : wantsPigmentHelp
        ? ['Vitamin C (10%–15%) or Derivative', 'Alpha Arbutin']
        : isOily
          ? ['Niacinamide (4%–5%)', 'Zinc PCA']
          : ['Hyaluronic Acid', 'Panthenol'],
    whyChosen: wantsRednessCalm
      ? 'Calms visible flushing and reinforces lipid synthesis without stinging low-pH acids.'
      : wantsPigmentHelp
        ? 'Supports daytime UV antioxidant defense while gently moderating excess melanin.'
        : 'Targets daytime shine or dehydration without overloading evening actives.',
    howToApply: 'Press 2–3 drops onto clean skin; allow 60 seconds to absorb before moisturizing.',
    frequency: 'Daily (Morning)',
    whatToAvoid: 'Do not stack high-strength Vitamin C directly with benzoyl peroxide or strong exfoliating acids.',
    expectedTimeline: 'Hydration within 1 week; visible tone/oil balance in 4–8 weeks.',
  };

  const amMoisturizer: RoutineStep = {
    id: 'am-moisturizer',
    slot: 'Morning Step 3',
    productType: isOily ? 'Oil-Free Ceramide Gel-Lotion' : 'Barrier-Supporting Ceramide Cream',
    recommendedActives: ['Ceramides (NP/AP/EOP)', 'Squalane', 'Glycerin'],
    whyChosen: 'Locks in hydration and cushions your stratum corneum prior to sunscreen.',
    howToApply: 'Smooth a nickel-sized amount over face and neck (optional to skip if your SPF is already moisturizing on very oily skin).',
    frequency: 'Daily (Morning)',
    whatToAvoid: 'Heavy fragrance/essential oils if your skin is reactive or blemish-prone.',
    expectedTimeline: 'Softer suppleness immediately; steadier barrier resilience over 2–4 weeks.',
  };

  const amSunscreen: RoutineStep = {
    id: 'am-sunscreen',
    slot: 'Morning Step 4 (Essential)',
    productType: wantsRednessCalm || wantsPigmentHelp ? 'Broad-Spectrum Mineral or Tinted SPF 30–50+' : 'Lightweight Broad-Spectrum SPF 30–50+',
    recommendedActives: wantsRednessCalm || wantsPigmentHelp ? ['Zinc Oxide', 'Iron Oxides (if tinted)'] : ['Mineral or Modern Photostable UV Filters'],
    whyChosen: wantsPigmentHelp
      ? 'Blocks UVA/UVB and visible light so dark marks and melasma patterns stop darkening.'
      : 'Highest-evidence daily step to preserve collagen, prevent spots, and protect barrier recovery.',
    howToApply: 'Apply two finger-lengths across face, ears, and neck 15 minutes before sun; reapply every 2 hours outdoors.',
    frequency: 'Every single morning (rain or shine)',
    whatToAvoid: 'Never mix sunscreen into moisturizer or foundation in your palm—layer cleanly on top.',
    expectedTimeline: 'Prevents new UV darkening immediately; visible tone clarity builds over 8–12+ weeks.',
  };

  const pmCleanser: RoutineStep = {
    id: 'pm-cleanser',
    slot: 'Night Step 1',
    productType: 'Thorough Gentle Evening Cleanser',
    recommendedActives: ['Mild Surfactants', 'Glycerin', 'Ceramides'],
    whyChosen: 'Removes daytime sunscreen, sweat, and urban particulates thoroughly without stripping.',
    howToApply: 'Massage gently for 45–60 seconds (double cleanse with plain micellar water or light balm first only if wearing water-resistant SPF/makeup).',
    frequency: 'Daily (Night)',
    whatToAvoid: 'Over-scrubbing or using harsh sulfates (SLS).',
    expectedTimeline: 'Cleaner pores and reduced overnight congestion within 1–2 weeks.',
  };

  let pmTreatment: RoutineStep;
  if (isSensitive) {
    pmTreatment = {
      id: 'pm-treatment',
      slot: 'Night Step 2',
      productType: 'Low-Irritation Targeted Corrector (Azelaic Acid or Peptides)',
      recommendedActives: wantsAcneHelp || wantsRednessCalm ? ['Azelaic Acid (10%)', 'Panthenol'] : ['Peptides', 'Hyaluronic Acid'],
      whyChosen: 'Respects your sensitive reactivity while addressing redness, mild congestion, or early fine lines without retinoid/acid burn.',
      howToApply: 'Apply a thin pea-sized layer on dry skin 3–4 nights/week at first, buffering over moisturizer if needed.',
      frequency: '3–5 nights per week (increase only if calm)',
      whatToAvoid: 'Avoid combining glycolic acid, salicylic acid, and retinol in the same regimen during sensitivity flares.',
      expectedTimeline: 'Calmer tone in 3–6 weeks; smoother texture in 8–12 weeks.',
    };
  } else if (wantsAcneHelp && !wantsAntiAging) {
    pmTreatment = {
      id: 'pm-treatment',
      slot: 'Night Step 2',
      productType: 'Targeted Pore Exfoliant OR Gentle Retinoid (Alternating Nights)',
      recommendedActives: ['Salicylic Acid (2% BHA) 2x/wk', 'Adapalene / Retinol 2–3x/wk'],
      whyChosen: 'Clears compacted follicular sebum while gradually normalizing pore lining turnover.',
      howToApply: 'Wait until face is fully dry, use a pea-sized amount, and keep exfoliating acids and retinoids on SEPARATE nights.',
      frequency: '2–4 nights per week total (never stack both on the same night)',
      whatToAvoid: 'Do not combine BHA, benzoyl peroxide, and retinol in the same evening.',
      expectedTimeline: 'Clearer pores in 4–6 weeks; meaningful breakout reduction in 8–12 weeks.',
    };
  } else {
    pmTreatment = {
      id: 'pm-treatment',
      slot: 'Night Step 2',
      productType: wantsAntiAging || wantsAcneHelp ? 'Gradual Retinoid Serum (or Lactic/Azelaic Alternative)' : 'Gentle Lactic Acid or Alpha Arbutin Night Serum',
      recommendedActives:
        wantsAntiAging || wantsAcneHelp
          ? ['Retinol (0.1%–0.3%) or Retinaldehyde', 'Niacinamide']
          : ['Lactic Acid (5%) or Alpha Arbutin'],
      whyChosen: 'Supports evening cellular renewal, smoother texture, and steady pigment dispersal while minimizing barrier stress.',
      howToApply: 'Apply a pea-sized amount onto dry skin 2–3 nights weekly for the first month; skip if pregnant or breastfeeding.',
      frequency: '2–3 nights/week starting out (build slowly over 8 weeks)',
      whatToAvoid: 'Avoid pairing on the same night with glycolic acid, salicylic acid, or benzoyl peroxide.',
      expectedTimeline: 'Refined texture in 6–8 weeks; fine line & tone results in 12–16+ weeks.',
    };
  }

  const pmMoisturizer: RoutineStep = {
    id: 'pm-moisturizer',
    slot: 'Night Step 3',
    productType: isDry ? 'Rich Lipid-Replenishing Ceramide Cream' : 'Balanced Barrier Recovery Moisturizer',
    recommendedActives: ['Ceramides', 'Cholesterol', 'Shea Butter or Squalane'],
    whyChosen: 'Counteracts overnight transepidermal water loss (which peaks at night) and cushions targeted treatments.',
    howToApply: 'Apply generously over face and neck as your sealing night layer.',
    frequency: 'Daily (Night)',
    whatToAvoid: 'Skipping moisturizer on acne-prone skin—dehydration amplifies irritation and oil imbalance.',
    expectedTimeline: 'Plumper morning skin texture within 3–7 days.',
  };

  const pmAdditional: RoutineStep = {
    id: 'pm-additional',
    slot: 'Night Step 4 (As Needed)',
    productType: isDry || isSensitive ? 'Recovery Occlusive Balm (Dry Patches Only)' : 'Weekly Soothing / Clay Balance Mask (Optional)',
    recommendedActives: isDry || isSensitive ? ['Petrolatum / Dimethicone', 'Panthenol', 'Madecassoside'] : ['Kaolin Clay (T-zone only) or Hydrocolloid Blemish Patches'],
    whyChosen: isDry || isSensitive
      ? 'Seals flaky zones and protects healing barrier areas without active irritation.'
      : 'Gently absorbs excess T-zone shine once weekly or protects individual whiteheads from picking.',
    howToApply: isDry || isSensitive
      ? 'Tap a thin grain-of-rice layer over dry patches on non-retinoid nights.'
      : 'Use hydrocolloid patches on intact surface blemishes overnight, or T-zone mask max once weekly.',
    frequency: '1–2 nights per week as needed',
    whatToAvoid: 'Never seal strong retinoids or exfoliating acids underneath heavy petrolatum ("slugging" traps actives and intensifies irritation).',
    expectedTimeline: 'Immediate comfort and reduced picking trauma.',
  };

  return {
    morning: [amCleanser, amSerum, amMoisturizer, amSunscreen],
    night: [pmCleanser, pmTreatment, pmMoisturizer, pmAdditional],
    activeConflictNote:
      'SKINVERSE safety rule applied: This plan separates morning antioxidants/SPF from evening renewal actives and avoids layering retinoids with AHAs, BHAs, or benzoyl peroxide in the same step.',
    updatedAt: new Date().toISOString(),
  };
}

export function analyzeProductLocally(
  productName: string,
  rawIngredientsText: string,
  profile: SkinProfile
): ProductAnalysisResult {
  const cleanTokens = rawIngredientsText
    .split(/[\n,;•]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);

  const lowerTokens = cleanTokens.map((t) => t.toLowerCase());
  const keyActives: string[] = [];
  const potentialBenefits: string[] = [];
  const potentialIrritants: string[] = [];
  const fragranceAndAllergens: string[] = [];

  for (const ing of INGREDIENTS_LIBRARY) {
    const matched = ing.aliases.some((alias) => lowerTokens.some((tok) => tok.includes(alias)));
    if (matched) {
      keyActives.push(ing.name);
      potentialBenefits.push(`${ing.name}: ${ing.concernsHelped.slice(0, 3).join(', ')}`);
      if (ing.irritationPotential === 'Moderate' || ing.irritationPotential === 'Moderate to High') {
        potentialIrritants.push(`${ing.name} (${ing.irritationPotential} irritation potential — introduce gradually)`);
      }
    }
  }

  const fragranceKeywords = [
    'parfum',
    'fragrance',
    'limonene',
    'linalool',
    'citronellol',
    'geraniol',
    'eugenol',
    'citral',
    'cinnamal',
    'coumarin',
    'essential oil',
    'citrus',
    'lavandula',
    'mentha',
    'eucalyptus',
    'rosmarinus',
  ];
  const harshKeywords = [
    { key: 'alcohol denat', label: 'Denatured Alcohol (Alcohol Denat.) — can dry or sensitize delicate barriers when high on the list' },
    { key: 'sd alcohol', label: 'SD Alcohol — potential drying solvent' },
    { key: 'sodium lauryl sulfate', label: 'Sodium Lauryl Sulfate (SLS) — strong stripping surfactant' },
    { key: 'menthol', label: 'Menthol — cooling sensory irritant for rosacea/sensitive skin' },
    { key: 'witch hazel', label: 'Witch Hazel — may contain astringent tannins/alcohol' },
    { key: 'benzoyl peroxide', label: 'Benzoyl Peroxide — effective acne antibacterial, may bleach fabrics & dry barrier' },
  ];

  lowerTokens.forEach((tok, idx) => {
    const original = cleanTokens[idx];
    if (fragranceKeywords.some((fk) => tok.includes(fk))) {
      fragranceAndAllergens.push(original);
    }
    harshKeywords.forEach((hk) => {
      if (tok.includes(hk.key) && !potentialIrritants.includes(hk.label)) {
        potentialIrritants.push(hk.label);
      }
    });
    profile.allergies.forEach((allergy) => {
      const a = allergy.trim().toLowerCase();
      if (a && tok.includes(a)) {
        fragranceAndAllergens.push(`Matched user-listed allergy/avoidance: ${original}`);
      }
    });
  });

  const isSensitiveProfile = profile.sensitivity === 'high' || profile.sensitivity === 'reactive' || profile.skinType === 'sensitive';
  let suitabilityConsiderations = `Evaluated against your ${profile.skinType} skin type and ${profile.sensitivity} sensitivity.`;
  if (isSensitiveProfile && (fragranceAndAllergens.length > 0 || potentialIrritants.length > 0)) {
    suitabilityConsiderations +=
      ' Caution advised: this ingredient list contains potential fragrances, essential oils, or higher-strength actives that may trigger stinging on reactive skin.';
  } else if (keyActives.length > 0 && fragranceAndAllergens.length === 0) {
    suitabilityConsiderations +=
      ' Generally well-aligned as a fragrance-free option featuring recognizable supportive ingredients—confirm texture feel and patch test first.';
  } else if (cleanTokens.length === 0) {
    suitabilityConsiderations = 'No readable ingredient tokens were supplied.';
  }

  return {
    id: `prod_${Date.now()}`,
    source: 'verified_local_parser',
    analyzedAt: new Date().toISOString(),
    detectedProductName: productName.trim() || 'Submitted Ingredient List',
    extractedIngredients: cleanTokens,
    keyActives: keyActives.length > 0 ? keyActives : ['No major monograph actives matched — formula appears primarily base/emollient/cleansing'],
    potentialBenefits:
      potentialBenefits.length > 0
        ? potentialBenefits
        : ['Check top 5 ingredients (water, glycerin, fatty alcohols, silicones) for foundational hydration or texture support.'],
    potentialIrritants,
    fragranceAndAllergens: Array.from(new Set(fragranceAndAllergens)),
    suitabilityConsiderations,
    usagePrecautions:
      'No cosmetic formulation is universally safe for every individual. Patch test on the inner forearm or jawline for 48–72 hours before full-face application, and never combine multiple exfoliating acids or retinoids in the same step.',
    confidenceNote:
      'Verified Local INCI Parser: parsed strictly from the exact ingredient text provided without inventing unlisted ingredients.',
  };
}

export function getSmartProductRecommendations(profile: SkinProfile): Array<{
  product: CuratedProduct;
  matchReason: string;
  budgetFit: boolean;
}> {
  const budgetMatch = (pref: BudgetPreference, tier: CuratedProduct['priceTier']) => {
    if (pref === 'budget_friendly') return tier === 'Budget ($)';
    if (pref === 'balanced') return tier === 'Budget ($)' || tier === 'Mid-Range ($$)';
    return true;
  };

  const isSensitive = profile.sensitivity === 'high' || profile.sensitivity === 'reactive' || profile.skinType === 'sensitive';

  return CURATED_PRODUCTS.filter((p) => p.id !== 'fragrance-heavy-luxury-cream-example')
    .map((product) => {
      let score = 0;
      const reasons: string[] = [];

      if (product.suitableFor.includes(profile.skinType)) {
        score += 3;
        reasons.push(`Suited for ${profile.skinType} skin`);
      }
      if (isSensitive && product.fragranceFree) {
        score += 2;
        reasons.push('fragrance-free for sensitive comfort');
      }
      const sharedConcerns = product.targetConcerns.filter((c) =>
        profile.concerns.some((uc) => uc.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(uc.toLowerCase()))
      );
      if (sharedConcerns.length > 0) {
        score += sharedConcerns.length * 2;
        reasons.push(`targets ${sharedConcerns.slice(0, 2).join(' & ').toLowerCase()}`);
      }
      const fitsBudget = budgetMatch(profile.budgetPreference, product.priceTier);
      if (fitsBudget) score += 2;

      return {
        product,
        score,
        budgetFit: fitsBudget,
        matchReason: reasons.length > 0 ? reasons.join(' · ') : product.keyHighlights,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ product, matchReason, budgetFit }) => ({ product, matchReason, budgetFit }));
}

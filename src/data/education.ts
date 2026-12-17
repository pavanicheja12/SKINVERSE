import type { EducationTopic } from '../types/skinverse';

export const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: 'acne',
    title: 'Acne & Breakouts',
    classification: 'Medical Skin Condition',
    subtitle: 'Comedonal, inflammatory papules, pustules, and deeper follicular nodules',
    overview:
      'Acne occurs when hair follicles become plugged with excess sebum and dead keratinocytes, allowing Cutibacterium acnes proliferation and localized inflammation. Mild comedonal congestion often responds to steady cosmetic care, while deep painful nodules risk scarring and warrant medical care.',
    commonSigns: [
      'Open comedones (blackheads) and closed comedones (whiteheads)',
      'Red tender bumps (papules) or pus-filled pustules',
      'Deep painful nodules or cysts along cheeks, chin, or jawline',
      'Post-inflammatory dark marks or indented scars after lesions resolve',
    ],
    rootCauses: [
      'Androgen-driven sebaceous gland activity and sticky follicular shedding',
      'Cutibacterium acnes microbial imbalance triggering follicular inflammation',
      'Occlusive heavy oils, friction (helmets/masks), or over-stripping cleansers causing rebound barrier stress',
    ],
    evidenceBasedCare: [
      'Use a gentle pH-balanced cleanser twice daily rather than harsh scrubs or alcohol astringents.',
      'Introduce single evidence-backed actives such as salicylic acid (0.5%–2%), benzoyl peroxide (2.5%–5%), or adapalene/retinol gradually.',
      'Never pick or squeeze inflamed lesions, as trauma dramatically raises dark mark and scarring risk.',
    ],
    whenToSeeDermatologist: [
      'Deep, painful nodules or cysts leaving pitted or raised scars',
      'No meaningful improvement after 8–12 weeks of consistent gentle OTC care',
      'Sudden adult-onset acne accompanied by irregular cycles or excess facial hair growth',
    ],
    references: ['American Academy of Dermatology (AAD) Acne Guidelines', 'DermNet NZ: Acne Vulgaris', 'NHS: Acne Overview'],
  },
  {
    id: 'eczema',
    title: 'Eczema (Atopic & Irritant Dermatitis)',
    classification: 'Medical Skin Condition',
    subtitle: 'Compromised skin barrier marked by dryness, intense itch, and recurrent flares',
    overview:
      'Eczema reflects impaired epidermal barrier lipids (especially ceramides and filaggrin) paired with heightened immune reactivity. While gentle fragrance-free emollients reduce flare frequency, active eczematous patches require medical diagnosis rather than cosmetic exfoliation.',
    commonSigns: [
      'Dry, scaly, intensely itchy patches (often flexural creases, eyelids, hands, or cheeks)',
      'Erythema or darker violaceous/hyperpigmented plaques on deeper skin tones',
      'Weeping, crusting, or thickened lichenified skin from chronic scratching',
    ],
    rootCauses: [
      'Genetic barrier lipid deficiency and elevated transepidermal water loss',
      'Environmental triggers: dry winter air, hot showers, fragranced soaps, wool, or dust mites',
      'Overuse of cosmetic acids (AHAs/BHAs) or retinoids on reactive skin',
    ],
    evidenceBasedCare: [
      'Apply thick, fragrance-free ceramide/petrolatum moisturizers within 3 minutes after lukewarm bathing.',
      'Pause all exfoliating acids, retinoids, essential oils, and fragranced products during flares.',
      'Use soap-free syndet cleansers rather than alkaline bar soaps.',
    ],
    whenToSeeDermatologist: [
      'Yellow honey-colored crusting, oozing, or warmth suggesting secondary bacterial infection',
      'Widespread flares disrupting sleep or daily function despite gentle emollient care',
      'Eyelid or hand dermatitis requiring targeted prescription anti-inflammatory therapy',
    ],
    references: ['AAD Eczema Clinical Guidelines', 'NHS: Atopic Eczema', 'DermNet NZ: Atopic Dermatitis'],
  },
  {
    id: 'rosacea',
    title: 'Rosacea & Facial Flushing',
    classification: 'Medical Skin Condition',
    subtitle: 'Chronic centrofacial redness, neurovascular flushing, and stinging sensitivity',
    overview:
      'Rosacea is a chronic neurovascular and inflammatory condition primarily affecting the central cheeks, nose, chin, and forehead. Cosmetic soothing ingredients (niacinamide, azelaic acid, mineral zinc SPF) support comfort, while vascular/papular flares benefit from dermatologist-directed care.',
    commonSigns: [
      'Persistent central facial redness and rapid flushing triggers',
      'Visible dilated superficial capillaries (telangiectasias)',
      'Acne-like bumps without blackheads, plus stinging when applying routine products',
      'Gritty, watery, or irritated eyes (ocular rosacea)',
    ],
    rootCauses: [
      'Hyper-reactive facial blood vessels and innate immune cathelicidin pathways',
      'Triggers: UV exposure, heat, spicy food, hot beverages, alcohol, wind, and harsh exfoliants',
    ],
    evidenceBasedCare: [
      'Protect daily with zinc oxide / titanium dioxide mineral sunscreen (less stinging than older chemical UV filters).',
      'Choose soothing non-foaming cleansers, azelaic acid (10% OTC), niacinamide (2%–5%), and panthenol.',
      'Avoid menthol, witch hazel, alcohol toners, physical scrubs, and steam facials.',
    ],
    whenToSeeDermatologist: [
      'Persistent burning/redness of the eyes or blurry vision (needs prompt ophthalmic/dermatologic review)',
      'Progressive thickening of nasal skin or frequent pustular flares',
      'Uncertainty distinguishing rosacea from lupus butterfly rash or seborrheic dermatitis',
    ],
    references: ['National Rosacea Society / AAD Consensus', 'DermNet NZ: Rosacea'],
  },
  {
    id: 'psoriasis',
    title: 'Psoriasis',
    classification: 'Medical Skin Condition',
    subtitle: 'Immune-mediated well-demarcated scaly plaques on scalp, elbows, knees, or nails',
    overview:
      'Psoriasis is an autoimmune-driven acceleration of epidermal turnover causing thick, sharply bordered plaques. Cosmetics alone cannot treat psoriasis, though gentle moisturizing softens surface scale.',
    commonSigns: [
      'Well-defined raised plaques with silvery-white scale (or purplish-gray on rich skin tones)',
      'Thick scalp scaling extending past the hairline',
      'Nail pitting, oil-drop discoloration, or nail lifting',
    ],
    rootCauses: [
      'Polygenic immune dysregulation (IL-17/IL-23/TNF pathways) speeding keratinocyte proliferation',
      'Triggers include strep infections, skin trauma (Koebner phenomenon), stress, and select medications',
    ],
    evidenceBasedCare: [
      'Keep plaques softened with fragrance-free urea or ceramide creams; never forcefully pick scales.',
      'Seek professional diagnosis before applying harsh cosmetic peels to scaly scalp or facial patches.',
    ],
    whenToSeeDermatologist: [
      'Any suspected psoriatic plaques for accurate diagnosis and targeted topical or systemic therapy',
      'Joint stiffness, swollen fingers/toes, or heel pain (screen for psoriatic arthritis)',
    ],
    references: ['AAD / NPF Psoriasis Guidelines', 'WHO Global Report on Psoriasis', 'NHS: Psoriasis'],
  },
  {
    id: 'pigmentation',
    title: 'Pigmentation Disorders (PIH & Melasma)',
    classification: 'Cosmetic & Preventive Science',
    subtitle: 'Post-inflammatory hyperpigmentation, sun lentigines, and melasma-like patches',
    overview:
      'Uneven pigmentation ranges from localized post-acne dark marks (PIH) to symmetrical hormonal/UV-driven melasma patterns. Mild superficial pigment responds gradually to cosmetic tyrosinase inhibitors and strict UV/visible-light protection, whereas melasma requires dermatologist guidance to avoid rebound darkening.',
    commonSigns: [
      'Flat tan, brown, or slate-gray patches after healed pimples or irritation (PIH)',
      'Symmetrical mottled brown patches over cheeks, forehead, or upper lip (melasma-like pattern)',
      'Isolated sun spots on sun-exposed areas',
    ],
    rootCauses: [
      'UVA, UVB, and high-energy visible light stimulating excess melanin synthesis',
      'Post-inflammatory cytokine signaling after acne, burns, or overly aggressive peels',
      'Hormonal shifts and heat exposure in melasma-prone individuals',
    ],
    evidenceBasedCare: [
      'Use broad-spectrum SPF 30–50+ daily—ideally tinted with iron oxides to block visible light.',
      'Combine gentle pigment regulators (niacinamide, alpha arbutin, azelaic acid, vitamin C) slowly without irritating skin.',
    ],
    whenToSeeDermatologist: [
      'Any dark spot that changes size, shape, border, color, bleeds, or looks markedly different from surrounding spots',
      'Stubborn melasma unresponsive after 12 weeks of strict sun protection and gentle cosmetic brighteners',
    ],
    references: ['DermNet NZ: Hyperpigmentation & Melasma', 'AAD Dark Spots Guidance'],
  },
  {
    id: 'fungal',
    title: 'Fungal & Yeast Skin Conditions',
    classification: 'Medical Skin Condition',
    subtitle: 'Tinea (ringworm), pityriasis versicolor, and seborrheic/Malassezia imbalance',
    overview:
      'Superficial fungal infections (dermatophytes or Malassezia yeast) frequently mimic dry patches, eczema, or acne. Applying standard moisturizers or topical steroids without proper diagnosis can worsen fungal rashes.',
    commonSigns: [
      'Annular (ring-shaped) scaly patches with a slightly raised active outer border',
      'Hypopigmented or tan fine-scaly spots across upper chest/back (tinea versicolor)',
      'Uniform itchy small bumps along hairline/forehead or greasy scale around eyebrows/nose creases',
    ],
    rootCauses: [
      'Warm, humid occlusion, shared damp surfaces, or overgrowth of skin yeast Malassezia',
    ],
    evidenceBasedCare: [
      'Keep skin clean, breathable, and dry after sweating; avoid sharing towels or razors.',
      'Do not self-treat unconfirmed rashes with hydrocortisone creams, which mask redness while helping fungi spread.',
    ],
    whenToSeeDermatologist: [
      'Expanding ring-shaped rashes, scalp hair loss with scale, or thickened crumbling nails',
      'Rashes failing to clear or spreading despite basic hygiene',
    ],
    references: ['DermNet NZ: Superficial Fungal Infections', 'NHS: Ringworm & Fungal Skin Care'],
  },
  {
    id: 'allergies',
    title: 'Skin Allergies & Contact Dermatitis',
    classification: 'Medical Skin Condition',
    subtitle: 'Irritant barrier reactions vs delayed allergic contact sensitization and hives',
    overview:
      'Contact dermatitis arises either immediately from direct barrier irritation (strong acids, soaps) or 24–72 hours after immune sensitization to fragrances, preservatives, nickel, or botanical extracts.',
    commonSigns: [
      'Itchy red rash matching where a cosmetic, jewelry, or hair product touched skin',
      'Eyelid puffiness or stinging from nail/hair/facial fragrance transfer',
      'Raised transient itchy wheals (urticaria/hives)',
    ],
    rootCauses: [
      'Fragrance mixes (limonene, linalool), methylisothiazolinone, essential oils, hair dyes, or metals',
    ],
    evidenceBasedCare: [
      'Patch test every new cosmetic product on the inner forearm for 48–72 hours before full-face use.',
      'During a flare, strip back to bland cleanser, ceramide cream, and mineral sunscreen until calm.',
    ],
    whenToSeeDermatologist: [
      'Seek URGENT emergency care if hives accompany lip/eyelid/throat swelling, wheezing, or dizziness',
      'Recurring facial/eyelid rashes needing formal dermatologist patch testing',
    ],
    references: ['AAD: Contact Dermatitis', 'DermNet NZ: Allergic Contact Dermatitis'],
  },
  {
    id: 'hair_scalp',
    title: 'Hair & Scalp Care',
    classification: 'Cosmetic & Preventive Science',
    subtitle: 'Dandruff, seborrheic flaking, scalp barrier comfort, and hair shedding awareness',
    overview:
      'A healthy scalp functions as an extension of facial skin—balancing sebum, microbiome stability, and gentle cleansing. While everyday flaking responds to targeted shampoos, patchy hair loss or scarring requires medical assessment.',
    commonSigns: [
      'White or yellowish scalp flakes with mild itching',
      'Increased hair shedding on pillows/brushes vs widened part or patchy bald spots',
      'Tender inflamed bumps around hair follicles',
    ],
    rootCauses: [
      'Seborrheic sensitivity to Malassezia lipids, harsh surfactant buildup, tight hairstyles (traction), stress/illness (telogen effluvium), or pattern miniaturization',
    ],
    evidenceBasedCare: [
      'Cleanse scalp regularly; use anti-dandruff actives (ketoconazole, zinc pyrithione, selenium sulfide, or salicylic acid) left on scalp 3–5 minutes before rinsing.',
      'Avoid tight high-tension braids/ponytails and excessive heat styling.',
    ],
    whenToSeeDermatologist: [
      'Sudden circular bald patches, painful scalp pustules, or shiny skin suggesting scarring alopecia',
      'Persistent hair thinning lasting more than 3 months (rule out iron/thyroid/hormonal causes)',
    ],
    references: ['AAD Hair Loss & Scalp Resource Center', 'NHS: Hair Loss & Dandruff'],
  },
  {
    id: 'nails',
    title: 'Nail Health & Warning Signs',
    classification: 'Cosmetic & Preventive Science',
    subtitle: 'Hydrating brittle nail plates while recognizing fungal or pigmented nail red flags',
    overview:
      'Nails consist of compact keratin plates vulnerable to repeated water-immersion drying and acetone removers. Cosmetic oils protect flexibility, while thickened discoloration or pigmented streaks merit medical evaluation.',
    commonSigns: [
      'Peeling, longitudinal ridging, and splitting from wet-dry cycles',
      'Yellow thickened crumbling subungual debris',
      'Dark brown or black vertical band running the length of a nail plate',
    ],
    rootCauses: [
      'Frequent detergent/handwashing exposure, gel manicure trauma, dermatophyte infection, or nail matrix disorders',
    ],
    evidenceBasedCare: [
      'Wear lined gloves for wet chores and massage petroleum jelly or jojoba/shea balm into cuticles nightly.',
      'Avoid aggressively scraping or digging under lifted nail plates.',
    ],
    whenToSeeDermatologist: [
      'Any new or widening dark pigmented band under a fingernail or toenail—especially extending onto the cuticle fold (Hutchinson sign)',
      'Painful red swollen nail folds, pus, or distorted crumbly nails',
    ],
    references: ['AAD: Nail Care & Warning Signs', 'DermNet NZ: Nail Pigmentation & Onychomycosis'],
  },
  {
    id: 'sun_protection',
    title: 'Sun Protection & UV Science',
    classification: 'Cosmetic & Preventive Science',
    subtitle: 'UVA aging rays, UVB burning rays, visible light, and proper sunscreen dosage',
    overview:
      'Ultraviolet radiation drives up to 80% of visible extrinsic facial aging, triggers melasma and post-acne pigment darkening, and damages cellular DNA. Daily broad-spectrum SPF is the foundation of every skincare routine.',
    commonSigns: [
      'Premature fine lines, mottled pigmentation, broken capillaries, and rough dry sun-exposed patches',
      'Acute sunburn redness and peeling after unprotected exposure',
    ],
    rootCauses: [
      'UVA penetrates clouds and window glass year-round; UVB peaks mid-day; visible blue/violet light deepens pigment in darker skin tones',
    ],
    evidenceBasedCare: [
      'Apply Broad-Spectrum SPF 30–50+ generously (~two finger-lengths for face and neck) every morning.',
      'Pair sunscreen with wide-brimmed hats, UV sunglasses, and shade during peak UV index hours.',
    ],
    whenToSeeDermatologist: [
      'Annual full-body skin checks or immediate review of any non-healing sore, pearly bump, rough scaly actinic spot, or changing mole (ABCDE signs)',
    ],
    references: ['WHO: Ultraviolet Radiation & Sun Protection', 'AAD: How to Select & Apply Sunscreen'],
  },
  {
    id: 'barrier',
    title: 'Skin Barrier Health',
    classification: 'Cosmetic Concern',
    subtitle: 'Stratum corneum lipid mortar, acid mantle pH, and recovery from over-exfoliation',
    overview:
      'Your outermost stratum corneum acts like a brick-and-mortar shield: corneocytes ("bricks") sealed by ceramides, cholesterol, and free fatty acids ("mortar"). When damaged by harsh cleansers or excessive actives, every product begins to sting.',
    commonSigns: [
      'Sudden stinging or burning even from plain moisturizer',
      'Tight shiny look paired with surface flaking and flushed cheeks',
      'More frequent small breakouts after introducing multiple acids or scrubs',
    ],
    rootCauses: [
      'Stacking retinoids, AHAs/BHAs, and foaming sulfates without recovery nights',
      'Low ambient humidity, windburn, or washing with very hot water',
    ],
    evidenceBasedCare: [
      'Run a 2–3 week "barrier reset": gentle non-foaming cleanser, panthenol/hyaluronic serum, ceramide moisturizer, and mineral SPF only.',
      'Reintroduce actives one at a time, spaced several days apart.',
    ],
    whenToSeeDermatologist: [
      'Cracking, bleeding, weeping skin, or persistent facial burning despite pausing all actives for 2 weeks',
    ],
    references: ['DermNet NZ: Skin Barrier Function', 'AAD: Sensitive Skin Care'],
  },
  {
    id: 'anti_ageing',
    title: 'Healthy Ageing & Photoaging Care',
    classification: 'Cosmetic Concern',
    subtitle: 'Supporting collagen density, surface elasticity, and realistic cosmetic expectations',
    overview:
      'Intrinsic chronological ageing thins dermal collagen slowly over decades, whereas extrinsic photoaging accelerates deep lines, sagging, and mottled spots. Consistent sunscreen, retinoids, antioxidants, and humectants measurably support healthier skin texture over months—without needing extreme multi-step routines.',
    commonSigns: [
      'Dynamic expression crinkles gradually etching into static fine lines',
      'Crepiness around delicate under-eye skin and loss of jawline firmness',
      'Coarse rough texture and uneven sun spots',
    ],
    rootCauses: [
      'Cumulative UV matrix metalloproteinase activation breaking down collagen and elastin fibers',
      'Natural decline in sebum, ceramides, and hyaluronic acid with age',
    ],
    evidenceBasedCare: [
      'Anchor mornings with antioxidant Vitamin C + Broad-Spectrum SPF 30–50+.',
      'Use a gradual evening retinoid (retinol/retinaldehyde) paired with ceramides and peptides, evaluating progress over 12–24 weeks.',
    ],
    whenToSeeDermatologist: [
      'Rough persistent scaly spots on sun-exposed temples/nose/scalp (evaluate for actinic keratoses)',
      'Interest in prescription tretinoin or in-clinic laser/procedural guidance',
    ],
    references: ['AAD: Skin Care in Your 30s–50s+', 'WHO Healthy Ageing & Photoprotection'],
  },
  {
    id: 'ingredient_science',
    title: 'Cosmetic Ingredient Science & Label Literacy',
    classification: 'Cosmetic & Preventive Science',
    subtitle: 'Reading INCI order, understanding pH & delivery, and avoiding marketing myths',
    overview:
      'Cosmetic labels list ingredients in descending order of weight above 1%, followed by ingredients under 1% in any order. Effective formulas rely on balanced pH, stable packaging, and skin-compatible delivery vehicles—not higher percentage numbers.',
    commonSigns: [
      'Confusion over "clean", "hypoallergenic", or "dermatologist-tested" marketing terms',
      'Irritation caused by combining multiple products containing hidden fragrance or overlapping acids',
    ],
    rootCauses: [
      'Lack of standardized definitions for marketing buzzwords compared to regulated INCI ingredient disclosures',
    ],
    evidenceBasedCare: [
      'Learn to scan the full INCI list for active percentages, denatured alcohol position, essential oils, and Fragrance/Parfum.',
      'Remember that "fragrance-free" means no added masking scent, whereas "unscented" may still include masking fragrance chemicals.',
    ],
    whenToSeeDermatologist: [
      'Repeated reactions across multiple supposedly "gentle" products—formal patch testing identifies exact culprit allergens',
    ],
    references: ['AAD: How to Read Skin Care Labels', 'EU/FDA Cosmetic INCI Labeling Standards'],
  },
];

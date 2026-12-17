import type { CompatibilityLevel, IngredientEntry } from '../types/skinverse';

export const INGREDIENTS_LIBRARY: IngredientEntry[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide (Vitamin B3)',
    aliases: ['niacinamide', 'nicotinamide', 'vitamin b3'],
    category: 'Barrier & Tone Regulator',
    whatItDoes:
      'Supports ceramide synthesis in the stratum corneum, moderates sebum output, calms visible redness, and slows melanosome transfer to surface keratinocytes.',
    concernsHelped: ['Visible pores', 'Oiliness', 'Uneven skin tone', 'Redness', 'Post-blemish marks', 'Weakened barrier'],
    suitableSkinTypes: ['Oily', 'Combination', 'Normal', 'Dry', 'Sensitive (at 2–5%)'],
    usageGuidance: '2%–5% once or twice daily in water-based serums or moisturizers. Higher 10% formulas are not always better and can sting sensitive skin.',
    irritationPotential: 'Low',
    precautions: 'Flushing or mild stinging can occur with 10%+ concentrations or compromised barriers; start with 2%–5%.',
    combiningCautions: 'Pairs smoothly with nearly all actives including retinoids, salicylic acid, hyaluronic acid, and zinc. Separate from low-pH pure L-ascorbic acid if flushing occurs.',
    evidenceSummary: 'Well-supported in randomized cosmetic trials for sebum moderation, barrier ceramide support, and mild hyperpigmentation improvement.',
    cautionPairs: {
      retinoids: { level: 'synergistic', note: 'Synergistic: Niacinamide strengthens barrier lipids and improves tolerability when starting retinoids.' },
      vitamin_c: { level: 'compatible', note: 'Generally compatible in modern formulas; separate AM/PM if pure low-pH L-ascorbic acid triggers temporary flushing.' },
      salicylic_acid: { level: 'synergistic', note: 'Complementary for oil and pore congestion without compounding irritation.' },
    },
  },
  {
    id: 'hyaluronic_acid',
    name: 'Hyaluronic Acid (Sodium Hyaluronate)',
    aliases: ['hyaluronic acid', 'sodium hyaluronate', 'hydrolyzed hyaluronic acid'],
    category: 'Humectant Hydrator',
    whatItDoes:
      'Binds water within the outer epidermis to temporarily plump dehydration lines and support skin suppleness.',
    concernsHelped: ['Visible dryness', 'Fine dehydration lines', 'Tightness', 'Post-treatment dryness'],
    suitableSkinTypes: ['Dry', 'Combination', 'Oily', 'Normal', 'Sensitive'],
    usageGuidance: 'Apply to slightly damp skin morning and/or evening, then seal immediately with a moisturizer containing emollients and occlusives.',
    irritationPotential: 'Low',
    precautions: 'Ultra-low molecular weight fragments can occasionally feel mildly sensitizing on broken skin; applying over dry air without a moisturizer seal may feel tight.',
    combiningCautions: 'Safe to combine with all actives including retinoids, AHAs, BHAs, vitamin C, and benzoyl peroxide.',
    evidenceSummary: 'Standard humectant backed by corneometry studies showing short- and medium-term surface hydration improvements.',
    cautionPairs: {
      retinoids: { level: 'synergistic', note: 'Helps buffer surface dehydration alongside retinoid therapy.' },
      glycolic_acid: { level: 'synergistic', note: 'Offsets post-exfoliation water loss when layered with a barrier moisturizer.' },
    },
  },
  {
    id: 'salicylic_acid',
    name: 'Salicylic Acid (BHA)',
    aliases: ['salicylic acid', 'bha', 'beta hydroxy acid'],
    category: 'Lipid-Soluble Exfoliant',
    whatItDoes:
      'Penetrates oil-filled follicles to loosen compacted corneocytes and sebum plugs while offering mild anti-inflammatory soothing.',
    concernsHelped: ['Blackheads & whiteheads', 'Inflammatory acne', 'Visible pores', 'Excess oiliness'],
    suitableSkinTypes: ['Oily', 'Combination', 'Acne-prone'],
    usageGuidance: '0.5%–2% leave-on toner/serum 2–4 evenings weekly, or short-contact cleanser. Daily leave-on BHA is unnecessary for most users.',
    irritationPotential: 'Moderate',
    precautions: 'Avoid if allergic to salicylates/aspirin; overuse strips the lipid barrier and worsens rebound redness. Do not apply to broken skin.',
    combiningCautions: 'Avoid layering in the same step with retinoids, benzoyl peroxide, or strong AHAs (glycolic/lactic) unless tolerance is well established.',
    evidenceSummary: 'Recognized OTC comedolytic standard in AAD acne guidelines for mild-to-moderate comedonal and papular acne.',
    cautionPairs: {
      retinoids: { level: 'caution_alternate', note: 'Alternate nights: stacking BHA and retinoids together increases peeling and barrier disruption.' },
      glycolic_acid: { level: 'caution_alternate', note: 'Avoid combining strong BHA and AHA in one session unless formulated as a calibrated rinse-off peel.' },
      lactic_acid: { level: 'caution_alternate', note: 'Alternate days to prevent over-exfoliation.' },
      benzoyl_peroxide: { level: 'caution_alternate', note: 'Alternate AM/PM or alternate days; stacking both causes pronounced dryness.' },
    },
  },
  {
    id: 'glycolic_acid',
    name: 'Glycolic Acid (AHA)',
    aliases: ['glycolic acid', 'aha', 'alpha hydroxy acid'],
    category: 'Water-Soluble Alpha Hydroxy Acid',
    whatItDoes:
      'Smallest AHA molecule; weakens desmosomal bonds between dead surface cells to accelerate dullness shedding, smooth rough texture, and fade superficial pigment.',
    concernsHelped: ['Texture irregularities', 'Dark spots', 'Uneven skin tone', 'Fine lines', 'Dullness'],
    suitableSkinTypes: ['Normal', 'Combination', 'Oily (resilient skin)'],
    usageGuidance: '5%–8% leave-on serum 1–3 evenings per week; strictly pair with daily broad-spectrum SPF 30+.',
    irritationPotential: 'Moderate to High',
    precautions: 'Increases UV sunburn sensitivity for up to a week after use. Darker skin tones should use lower strengths cautiously to prevent post-inflammatory hyperpigmentation from irritation.',
    combiningCautions: 'Do not use in the same routine as retinoids, salicylic acid, lactic acid, or high-strength L-ascorbic acid.',
    evidenceSummary: 'Extensively studied alpha hydroxy acid for photoaging texture, hyperpigmentation adjunct care, and stratum corneum turnover.',
    cautionPairs: {
      retinoids: { level: 'avoid_same_routine', note: 'Do not layer in the same evening—use on separate nights to protect barrier integrity.' },
      salicylic_acid: { level: 'caution_alternate', note: 'Alternate nights to avoid chemical over-exfoliation.' },
      lactic_acid: { level: 'avoid_same_routine', note: 'Redundant AHA stacking raises irritation without extra benefit.' },
      vitamin_c: { level: 'caution_alternate', note: 'Use Vitamin C in the morning and Glycolic Acid on select evenings.' },
    },
  },
  {
    id: 'lactic_acid',
    name: 'Lactic Acid (AHA)',
    aliases: ['lactic acid', 'sodium lactate'],
    category: 'Hydrating Alpha Hydroxy Acid',
    whatItDoes:
      'Larger molecular weight AHA that gently exfoliates surface corneocytes while acting as a natural moisturizing factor (NMF) humectant.',
    concernsHelped: ['Visible dryness with roughness', 'Texture irregularities', 'Uneven skin tone', 'Mild dark spots'],
    suitableSkinTypes: ['Dry', 'Combination', 'Normal', 'Mildly sensitive'],
    usageGuidance: '5%–10% 1–3 nights per week, followed by a ceramide moisturizer and daily daytime sunscreen.',
    irritationPotential: 'Low to Moderate',
    precautions: 'Increases sun sensitivity; avoid during active eczema flares or windburn.',
    combiningCautions: 'Alternate nights with retinoids and avoid combining with glycolic acid or salicylic acid in the same step.',
    evidenceSummary: 'Clinical studies show smoother texture and improved stratum corneum hydration with lower stinging than glycolic acid.',
    cautionPairs: {
      retinoids: { level: 'caution_alternate', note: 'Alternate evenings rather than layering together.' },
      glycolic_acid: { level: 'avoid_same_routine', note: 'Avoid combining two standalone AHAs simultaneously.' },
      salicylic_acid: { level: 'caution_alternate', note: 'Alternate nights if targeting both texture and clogged pores.' },
    },
  },
  {
    id: 'azelaic_acid',
    name: 'Azelaic Acid',
    aliases: ['azelaic acid', 'potassium azeloyl diglycinate'],
    category: 'Multi-Target Dicarboxylic Acid',
    whatItDoes:
      'Normalizes follicular keratinization, quiets inflammatory redness cascades, reduces acne-related bacteria, and inhibits hyperactive melanocytes without bleaching normal skin.',
    concernsHelped: ['Redness & rosacea-prone skin', 'Post-inflammatory hyperpigmentation', 'Melasma-like patterns', 'Acne & blemishes'],
    suitableSkinTypes: ['Sensitive', 'Combination', 'Oily', 'Dry', 'Rosacea-prone'],
    usageGuidance: '10% OTC formulas once daily or twice daily; gentle tingling for 10–15 minutes at start usually subsides over 2 weeks.',
    irritationPotential: 'Low to Moderate',
    precautions: 'Prescription 15%–20% strengths require medical evaluation; patch test first on reactive skin.',
    combiningCautions: 'Well tolerated alongside niacinamide, hyaluronic acid, and often vitamin C or gentle retinoids once acclimated.',
    evidenceSummary: 'Strong dermatologic evidence across AAD and DermNet guidelines for papulopustular rosacea, mild-moderate acne, and post-acne erythema/pigmentation.',
    cautionPairs: {
      niacinamide: { level: 'synergistic', note: 'Excellent combination for redness, uneven tone, and post-blemish marks.' },
      retinoids: { level: 'compatible', note: 'Compatible when skin is acclimated (e.g., Azelaic AM, Retinoid PM).' },
      glycolic_acid: { level: 'caution_alternate', note: 'Separate routines on sensitive skin to minimize stinging.' },
    },
  },
  {
    id: 'retinoids',
    name: 'Retinoids (Retinol, Retinaldehyde, Adapalene)',
    aliases: ['retinol', 'retinal', 'retinaldehyde', 'adapalene', 'retinyl palmitate', 'hydroxypinacolone retinoate'],
    category: 'Vitamin A Cellular Turnover Regulator',
    whatItDoes:
      'Binds nuclear retinoic acid receptors to normalize pore shedding, stimulate procollagen signaling, refine fine lines, and gradually disperse excess epidermal pigment.',
    concernsHelped: ['Acne & clogged pores', 'Fine lines & wrinkles', 'Texture irregularities', 'Acne marks', 'Photoaging spots'],
    suitableSkinTypes: ['Normal', 'Oily', 'Combination', 'Dry (buffered)', 'Sensitive (low-dose/short-contact)'],
    usageGuidance: 'Pea-sized amount on dry skin at night, 2–3 nights/week initially ("start low, go slow"), over moisturizer if sensitive. Results take 8–16+ weeks.',
    irritationPotential: 'Moderate to High',
    precautions: 'Avoid during pregnancy or while trying to conceive/breastfeeding unless explicitly cleared by a physician. Expect temporary dryness or flaking during weeks 2–4.',
    combiningCautions: 'Do not combine in the same night with benzoyl peroxide (oxidizes traditional retinol), AHAs, or BHAs.',
    evidenceSummary: 'Gold-standard dermatological ingredient class for photoaging and comedonal acne with decades of histologic and clinical validation.',
    cautionPairs: {
      niacinamide: { level: 'synergistic', note: 'Synergistic: pair niacinamide underneath or alongside retinol to reduce peeling.' },
      ceramides: { level: 'synergistic', note: 'Essential moisturizer partner to buffer retinoid dryness.' },
      glycolic_acid: { level: 'avoid_same_routine', note: 'Avoid same night; alternate nights to prevent barrier burns.' },
      salicylic_acid: { level: 'caution_alternate', note: 'Use BHA on non-retinoid nights or as a gentle morning cleanser only.' },
      benzoyl_peroxide: { level: 'avoid_same_routine', note: 'Use benzoyl peroxide in the AM and retinoid at PM (note: adapalene is more photostable than retinol, yet stacking still causes high irritation).' },
      vitamin_c: { level: 'caution_alternate', note: 'Best separated: Vitamin C in the morning under SPF, retinoid at night.' },
    },
  },
  {
    id: 'vitamin_c',
    name: 'Vitamin C (L-Ascorbic Acid & Derivatives)',
    aliases: ['ascorbic acid', 'l-ascorbic acid', 'sodium ascorbyl phosphate', '3-o-ethyl ascorbic acid', 'tetrahexyldecyl ascorbate'],
    category: 'Antioxidant & Brightener',
    whatItDoes:
      'Neutralizes UV-induced free radicals, inhibits tyrosinase pigment formation, and serves as an essential cofactor for collagen synthesis.',
    concernsHelped: ['Dark spots', 'Uneven skin tone', 'Dullness', 'Early fine lines', 'Environmental oxidative stress'],
    suitableSkinTypes: ['Normal', 'Dry', 'Combination', 'Oily (derivatives for Sensitive)'],
    usageGuidance: 'Apply 10%–15% L-ascorbic acid (or gentler derivatives like SAP/THD) each morning before moisturizer and sunscreen.',
    irritationPotential: 'Low to Moderate',
    precautions: 'Pure L-ascorbic acid is formulated at low pH (<3.5) and can sting compromised or rosacea-prone skin; discard if serum turns dark rust-brown (oxidized).',
    combiningCautions: 'Do not layer immediately with benzoyl peroxide (oxidizes vitamin C) or copper peptides in the same step.',
    evidenceSummary: 'Well-documented photoprotective synergy with sunscreen and mild-to-moderate pigment evening when stabilized with vitamin E and ferulic acid.',
    cautionPairs: {
      zinc_oxide: { level: 'synergistic', note: 'Antioxidant Vitamin C + broad-spectrum sunscreen yields stronger UV defense than sunscreen alone.' },
      sunscreen_filters: { level: 'synergistic', note: 'Ideal morning pairing before SPF 30–50.' },
      benzoyl_peroxide: { level: 'avoid_same_routine', note: 'Benzoyl peroxide can oxidize L-ascorbic acid on contact; separate usage.' },
      retinoids: { level: 'caution_alternate', note: 'Vitamin C in AM + Retinoid in PM optimizes pH and minimizes irritation.' },
    },
  },
  {
    id: 'ceramides',
    name: 'Ceramides (Ceramide NP, AP, EOP)',
    aliases: ['ceramide np', 'ceramide ap', 'ceramide eop', 'ceramides', 'phytosphingosine', 'cholesterol'],
    category: 'Biomimetic Barrier Lipids',
    whatItDoes:
      'Replenishes the intercellular lipid mortar between skin cells—especially effective when formulated alongside cholesterol and fatty acids—to stop transepidermal water loss.',
    concernsHelped: ['Visible dryness', 'Barrier damage', 'Redness from over-exfoliation', 'Eczema-prone dryness', 'Retinoid flaking'],
    suitableSkinTypes: ['Dry', 'Sensitive', 'Combination', 'Normal', 'Oily (light gel-lotion)'],
    usageGuidance: 'Use morning and night as your core moisturizer, especially after cleansing or active treatments.',
    irritationPotential: 'Low',
    precautions: 'Rich balm bases can feel heavy for very oily skin; look for gel-cream textures if acne-prone.',
    combiningCautions: 'Universally compatible; actively improves tolerance to retinoids, acids, and acne washes.',
    evidenceSummary: 'Cornerstone barrier-repair lipids supported by AAD and clinical dermatology guidelines for xerosis and atopic skin care.',
    cautionPairs: {
      retinoids: { level: 'synergistic', note: 'Recommended barrier cushion before or after retinoid application.' },
      panthenol: { level: 'synergistic', note: 'Paired soothing and lipid replenishment for stressed skin.' },
    },
  },
  {
    id: 'peptides',
    name: 'Peptides (Signal, Carrier & Neurotransmitter Peptides)',
    aliases: ['palmitoyl tripeptide', 'matrixyl', 'copper tripeptide', 'acetyl hexapeptide', 'peptides'],
    category: 'Conditioning & Firmness Messengers',
    whatItDoes:
      'Short amino-acid chains that support hydration, barrier resilience, and surface elasticity messaging with very low irritation risk.',
    concernsHelped: ['Fine lines', 'Dehydration crepiness', 'Loss of bounce', 'Sensitive-skin anti-aging'],
    suitableSkinTypes: ['Dry', 'Normal', 'Sensitive', 'Combination', 'Oily'],
    usageGuidance: 'Apply morning and/or night on clean, slightly damp skin before heavier creams.',
    irritationPotential: 'Low',
    precautions: 'Modest gradual effects compared to prescription retinoids; avoid copper peptides in the exact same step as low-pH acids or pure L-ascorbic acid.',
    combiningCautions: 'Copper tripeptide-1 can destabilize in strong low-pH acids/L-ascorbic acid; most signal peptides pair easily with niacinamide and ceramides.',
    evidenceSummary: 'Moderate cosmetic evidence for hydration and mild surface fine-line smoothing; excellent alternative when retinoids are not tolerated.',
    cautionPairs: {
      hyaluronic_acid: { level: 'synergistic', note: 'Plumps fine dehydration lines comfortably.' },
      glycolic_acid: { level: 'caution_alternate', note: 'Strong low-pH acids may hydrolyze delicate peptide chains if layered simultaneously.' },
    },
  },
  {
    id: 'panthenol',
    name: 'Panthenol (Provitamin B5)',
    aliases: ['panthenol', 'd-panthenol', 'provitamin b5'],
    category: 'Soothing Humectant & Barrier Repair',
    whatItDoes:
      'Draws moisture into the upper epidermis, softens rough texture, and calms redness following barrier stress or cosmetic procedures.',
    concernsHelped: ['Redness', 'Irritated or stinging skin', 'Visible dryness', 'Post-acne barrier recovery'],
    suitableSkinTypes: ['Sensitive', 'Dry', 'Normal', 'Combination', 'Oily'],
    usageGuidance: '1%–5% daily morning and night in soothing serums, essences, or barrier creams.',
    irritationPotential: 'Low',
    precautions: 'Rare contact sensitivity in isolated individuals; generally among the mildest cosmetic ingredients.',
    combiningCautions: 'No known active conflicts; ideal recovery companion whenever using exfoliants or acne treatments.',
    evidenceSummary: 'Backed by transepidermal water loss (TEWL) reduction and skin-soothing studies.',
    cautionPairs: {
      ceramides: { level: 'synergistic', note: 'Classic barrier recovery duo.' },
      salicylic_acid: { level: 'synergistic', note: 'Cushions potential dryness after BHA cleansing.' },
    },
  },
  {
    id: 'kojic_acid',
    name: 'Kojic Acid',
    aliases: ['kojic acid', 'kojic dipalmitate'],
    category: 'Tyrosinase-Inhibiting Brightener',
    whatItDoes:
      'Chelates copper at the active site of tyrosinase to help reduce excess melanin synthesis in dark spots and post-blemish marks.',
    concernsHelped: ['Dark spots', 'Hyperpigmentation', 'Melasma-like pigmentation patterns', 'Acne marks'],
    suitableSkinTypes: ['Normal', 'Oily', 'Combination'],
    usageGuidance: 'Typically 1% or less in targeted serums/creams once daily; always pair with strict tinted or high-UVA sunscreen.',
    irritationPotential: 'Moderate',
    precautions: 'Higher risk of allergic contact dermatitis or irritation than alpha arbutin or niacinamide. Stop immediately if itching or redness escalates.',
    combiningCautions: 'Avoid stacking with strong AHAs, retinoids, and benzoyl peroxide in the same step on reactive skin.',
    evidenceSummary: 'Established cosmetic tyrosinase inhibitor often combined with niacinamide or arbutin in hyperpigmentation regimens.',
    cautionPairs: {
      alpha_arbutin: { level: 'compatible', note: 'Often paired in gentle pigment serums, though monitor sensitive skin.' },
      retinoids: { level: 'caution_alternate', note: 'Use cautiously on alternate nights if barrier sensitivity occurs.' },
      zinc_oxide: { level: 'synergistic', note: 'Daily mineral UV/visible-light protection prevents pigment rebound.' },
    },
  },
  {
    id: 'alpha_arbutin',
    name: 'Alpha Arbutin',
    aliases: ['alpha arbutin', 'alpha-arbutin', 'arbutin'],
    category: 'Gentle Pigment Equalizer',
    whatItDoes:
      'Slowly releases hydroquinone-like tyrosinase inhibition in trace controlled fashion to gradually fade uneven dark patches without harsh bleaching.',
    concernsHelped: ['Hyperpigmentation', 'Dark spots', 'Post-acne marks', 'Uneven skin tone'],
    suitableSkinTypes: ['Dry', 'Normal', 'Combination', 'Oily', 'Sensitive'],
    usageGuidance: '1%–2% morning and/or evening for 8–12 weeks alongside daily broad-spectrum sunscreen.',
    irritationPotential: 'Low',
    precautions: 'Requires consistent UV protection to hold pigment gains; avoid storing in excessive heat where pH drift can degrade formulas.',
    combiningCautions: 'Pairs smoothly with niacinamide, hyaluronic acid, vitamin C, and azelaic acid.',
    evidenceSummary: 'Cosmetic trials indicate visible spot lightening over 8–12 weeks with much lower sensitization than kojic acid.',
    cautionPairs: {
      niacinamide: { level: 'synergistic', note: 'Targets both melanin production and pigment transfer safely.' },
      vitamin_c: { level: 'synergistic', note: 'Complementary morning brightening pair under SPF.' },
    },
  },
  {
    id: 'benzoyl_peroxide',
    name: 'Benzoyl Peroxide',
    aliases: ['benzoyl peroxide', 'bpo'],
    category: 'Antimicrobial Acne Agent',
    whatItDoes:
      'Releases oxygen free radicals inside pores to kill Cutibacterium acnes without inducing bacterial antibiotic resistance, while gently peeling follicular plugs.',
    concernsHelped: ['Inflammatory acne papules & pustules', 'Recurring chest/jawline breakouts'],
    suitableSkinTypes: ['Oily', 'Combination', 'Acne-prone'],
    usageGuidance: '2.5%–5% cleanser (leave on 1–2 min then rinse) or thin spot gel once daily. 2.5% matches 10% efficacy with far less irritation.',
    irritationPotential: 'Moderate to High',
    precautions: 'Bleaches dark pillowcases, towels, and clothing permanently! Patch test first; rare true contact allergy causes marked swelling/burning.',
    combiningCautions: 'Degrades traditional retinol and oxidizes vitamin C if layered together. Separate AM wash vs PM retinoid, and avoid stacking leave-on BHA.',
    evidenceSummary: 'First-line OTC acne therapy endorsed by AAD guidelines and essential when pairing with topical/oral antibiotics to prevent resistance.',
    cautionPairs: {
      retinoids: { level: 'avoid_same_routine', note: 'Do not apply at the same time as retinol; use BPO wash in AM and retinoid at PM.' },
      vitamin_c: { level: 'avoid_same_routine', note: 'Oxidizes vitamin C on skin; separate completely.' },
      salicylic_acid: { level: 'caution_alternate', note: 'Avoid stacking strong leave-on BPO + BHA; alternate days.' },
    },
  },
  {
    id: 'zinc_oxide',
    name: 'Zinc Oxide (Mineral UV Filter & Soother)',
    aliases: ['zinc oxide', 'non-nano zinc oxide'],
    category: 'Broad-Spectrum Mineral UV Filter',
    whatItDoes:
      'Scatters, reflects, and absorbs UVA1, UVA2, and UVB wavelengths while providing mild anti-inflammatory calming (especially helpful for redness and melasma-prone skin, particularly when tinted with iron oxides).',
    concernsHelped: ['Sunburn & photoaging prevention', 'Melasma-like patterns', 'Post-acne dark marks', 'Rosacea & sensitive skin redness'],
    suitableSkinTypes: ['Sensitive', 'Dry', 'Normal', 'Combination', 'Oily (fluid mineral formulas)'],
    usageGuidance: 'Apply two finger-lengths across face and neck every morning 15 minutes before sun; reapply every 2 hours outdoors.',
    irritationPotential: 'Low',
    precautions: 'Non-tinted formulas can leave a white cast on deeper skin tones; tinted iron-oxide mineral formulas blend better and add visible-light defense.',
    combiningCautions: 'Safe over all morning skincare once serums/moisturizers have absorbed; do not mix sunscreen directly with moisturizer in your palm (dilutes SPF film).',
    evidenceSummary: 'Broadest single-ingredient UVA/UVB protection recognized by FDA/WHO; iron-oxide-tinted zinc formulas are top choice for hyperpigmentation.',
    cautionPairs: {
      vitamin_c: { level: 'synergistic', note: 'Layer Vitamin C serum first, let dry, then apply Zinc Oxide SPF.' },
      kojic_acid: { level: 'synergistic', note: 'Essential UV/visible light shield while using pigment correctors.' },
    },
  },
  {
    id: 'sunscreen_filters',
    name: 'Mineral & Chemical Sunscreen Filters',
    aliases: ['titanium dioxide', 'avobenzone', 'octocrylene', 'homosalate', 'ethylhexyl triazone', 'tinosorb', 'uvinul', 'bemotrizinol'],
    category: 'Photoprotection Systems',
    whatItDoes:
      'Chemical (organic) UV filters absorb UV photons and convert them to harmless thermal energy with lightweight, zero-cast wear; mineral (inorganic) filters (zinc oxide, titanium dioxide) both absorb and scatter UV with minimal stinging around sensitive eyes.',
    concernsHelped: ['Photoaging & fine lines', 'Hyperpigmentation & melasma worsening', 'Sunburn', 'Skin cancer risk reduction'],
    suitableSkinTypes: ['All skin types (choose mineral for reactive/post-procedure skin; sheer chemical/hybrid for zero cast on deep tones)'],
    usageGuidance: 'Choose Broad-Spectrum SPF 30 to 50+. Apply generously as final morning skincare step before makeup.',
    irritationPotential: 'Low to Moderate',
    precautions: 'Reapply every 2 hours during direct outdoor sun, sweating, or swimming. Older US chemical filters like avobenzone/oxybenzone may sting sensitive eyes.',
    combiningCautions: 'Always layer on top of absorbed skincare rather than blending into foundation or moisturizer.',
    evidenceSummary: 'Consistent daily broad-spectrum sunscreen is the single highest-impact intervention for preventing photoaging, pigment recurrence, and UV carcinogenesis.',
    cautionPairs: {
      glycolic_acid: { level: 'synergistic', note: 'Mandatory daily protection whenever using AHAs.' },
      retinoids: { level: 'synergistic', note: 'Mandatory daily morning protection when using evening retinoids.' },
    },
  },
];

export function checkIngredientPair(idA: string, idB: string): {
  level: CompatibilityLevel;
  headline: string;
  guidance: string;
} {
  if (idA === idB) {
    return {
      level: 'caution_alternate',
      headline: 'Duplicate Ingredient Category',
      guidance: 'Using two separate products with the same strong active increases cost and irritation without improving results.',
    };
  }
  const ingA = INGREDIENTS_LIBRARY.find((i) => i.id === idA);
  const ingB = INGREDIENTS_LIBRARY.find((i) => i.id === idB);
  if (!ingA || !ingB) {
    return {
      level: 'compatible',
      headline: 'Select Two Ingredients',
      guidance: 'Pick any two cosmetic ingredients to review formulation and barrier compatibility.',
    };
  }

  const directA = ingA.cautionPairs[idB];
  const directB = ingB.cautionPairs[idA];
  const match = directA || directB;

  if (match) {
    const headlineMap: Record<CompatibilityLevel, string> = {
      synergistic: 'Synergistic Pairing',
      compatible: 'Generally Compatible',
      caution_alternate: 'Use Caution — Alternate Routines',
      avoid_same_routine: 'Avoid Applying in the Same Step',
    };
    return {
      level: match.level,
      headline: headlineMap[match.level],
      guidance: match.note,
    };
  }

  return {
    level: 'compatible',
    headline: 'Generally Compatible',
    guidance: `${ingA.name} and ${ingB.name} have no direct chemical deactivation or major stacking conflict. Introduce one new product at a time and patch test first.`,
  };
}

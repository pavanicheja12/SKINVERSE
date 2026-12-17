export type SkinversePage =
  | 'landing'
  | 'onboarding'
  | 'dashboard'
  | 'profile'
  | 'scanner'
  | 'report'
  | 'chat'
  | 'ingredients'
  | 'routine'
  | 'product_analyser'
  | 'progress'
  | 'education';

export type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';
export type SensitivityLevel = 'low' | 'moderate' | 'high' | 'reactive';
export type AgeRange = '18-24' | '25-34' | '35-44' | '45-54' | '55+';
export type SunExposureLevel = 'minimal' | 'moderate' | 'high' | 'outdoor_daily';
export type BudgetPreference = 'budget_friendly' | 'balanced' | 'premium';

export interface SkinProfile {
  name: string;
  skinType: SkinType;
  concerns: string[];
  ageRange: AgeRange;
  sensitivity: SensitivityLevel;
  allergies: string[];
  existingRoutine: string;
  currentProducts: string;
  lifestyleHabits: string;
  sunExposure: SunExposureLevel;
  environment: string;
  goals: string[];
  budgetPreference: BudgetPreference;
  onboardingCompleted: boolean;
  updatedAt: string;
}

export type FacialView = 'front' | 'left' | 'right';

export interface SkinScanImage {
  id: string;
  view: FacialView;
  mimeType: string;
  dataBase64: string;
  capturedAt: string;
}

export interface ScanQuestionnaire {
  primaryConcerns: string[];
  affectedArea?: string;
  durationAndSpread?: string;
  symptomDescription?: string;
  breakoutFrequency: 'none' | 'occasional' | 'frequent' | 'persistent';
  tightnessOrFlaking: 'none' | 'mild' | 'moderate' | 'severe';
  middayShine: 'matte' | 't_zone_only' | 'all_over';
  stingingWithProducts: boolean;
  sunscreenConsistency: 'daily' | 'sometimes' | 'rarely';
  recentIrritationOrNewActives: string;
  sleepAndStressNote: string;
}

export type FacialRegion =
  | 'forehead'
  | 'cheeks'
  | 't_zone'
  | 'under_eye'
  | 'jawline'
  | 'nose'
  | 'overall';

export interface FacialObservation {
  characteristic: string;
  region: FacialRegion;
  xPercent: number;
  yPercent: number;
  severityLevel: 'Minimal' | 'Mild' | 'Moderate' | 'Prominent';
  whatIsVisible: string;
  possibleExplanations: string;
  confidence: 'Low' | 'Moderate' | 'Uncertain';
  suggestedNextSteps: string;
  seekProfessionalWhen: string;
}

export interface LikelySkinProblem {
  patternName: string;
  likelihood: 'Primary Match' | 'Possible Contributor' | 'Differential to Rule Out';
  category: 'Cosmetic Concern' | 'Possible Medical Condition';
  whyItMatches: string;
  commonTriggers: string;
  actionableNextSteps: string;
  seeDermatologistWhen: string;
}

export interface SkinPerspectiveOption {
  perspectiveTitle: string;
  guidance: string;
}

export interface RealProductSuggestion {
  category: string;
  brandAndName: string;
  whyItFits: string;
  howToUse: string;
  priceTier?: string;
}

export interface MaskOrTreatmentSuggestion {
  name: string;
  frequency: string;
  benefit: string;
  caution: string;
}

export interface TransformationPhase {
  phase: string;
  focus: string;
  dailyAction: string;
}

export interface SkinAnalysisReport {
  id: string;
  source: 'ai_vision' | 'ai_symptom_assessment' | 'questionnaire_estimate';
  analyzedAt: string;
  summary: string;
  friendlyNote?: string;
  primaryConclusion?: string;
  likelyProblems?: LikelySkinProblem[];
  followUpQuestions?: string[];
  perspectivesAndOptions?: SkinPerspectiveOption[];
  realProductSuggestions?: RealProductSuggestion[];
  masksAndTreatments?: MaskOrTreatmentSuggestion[];
  womenTransformationRoadmap?: TransformationPhase[];
  lightingQualityNote: string;
  redFlagsDetected: boolean;
  redFlagGuidance: string;
  viewsAnalyzed: FacialView[];
  observations: FacialObservation[];
  frontPreviewImage?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  source?: 'ai_chat' | 'educational_reference';
  warningBanner?: string;
}

export type CompatibilityLevel = 'synergistic' | 'compatible' | 'caution_alternate' | 'avoid_same_routine';

export interface IngredientEntry {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  whatItDoes: string;
  concernsHelped: string[];
  suitableSkinTypes: string[];
  usageGuidance: string;
  irritationPotential: 'Low' | 'Low to Moderate' | 'Moderate' | 'Moderate to High';
  precautions: string;
  combiningCautions: string;
  evidenceSummary: string;
  cautionPairs: Record<string, { level: CompatibilityLevel; note: string }>;
}

export interface RoutineStep {
  id: string;
  slot: string;
  productType: string;
  recommendedActives: string[];
  whyChosen: string;
  howToApply: string;
  frequency: string;
  whatToAvoid: string;
  expectedTimeline: string;
  customProductName?: string;
}

export interface RoutinePlan {
  morning: RoutineStep[];
  night: RoutineStep[];
  activeConflictNote: string;
  updatedAt: string;
}

export interface CuratedProduct {
  id: string;
  name: string;
  brand: string;
  category: 'Cleanser' | 'Treatment Serum' | 'Moisturizer' | 'Sunscreen' | 'Exfoliant' | 'Mask' | 'Recovery Treatment';
  priceTier: 'Budget ($)' | 'Mid-Range ($$)' | 'Prestige ($$$)';
  approxPriceUsd: number;
  suitableFor: SkinType[];
  targetConcerns: string[];
  fragranceFree: boolean;
  ingredients: string[];
  keyHighlights: string;
}

export interface ProductAnalysisResult {
  id: string;
  source: 'ai_cosmetologist' | 'verified_local_parser';
  analyzedAt: string;
  detectedProductName: string;
  extractedIngredients: string[];
  keyActives: string[];
  potentialBenefits: string[];
  potentialIrritants: string[];
  fragranceAndAllergens: string[];
  suitabilityConsiderations: string;
  usagePrecautions: string;
  confidenceNote: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  acneScore: number; // 1 (clear) - 10 (severe)
  pigmentationScore: number; // 1 (even) - 10 (prominent)
  hydrationScore: number; // 1 (dehydrated) - 10 (plump/hydrated)
  routineCompletedMorning: boolean;
  routineCompletedNight: boolean;
  reactionsOrIrritation: string;
  notes: string;
  weeklyPhotoDataUrl?: string;
  lightingNote?: string;
}

export interface EducationTopic {
  id: string;
  title: string;
  classification: 'Cosmetic Concern' | 'Medical Skin Condition' | 'Cosmetic & Preventive Science';
  subtitle: string;
  overview: string;
  commonSigns: string[];
  rootCauses: string[];
  evidenceBasedCare: string[];
  whenToSeeDermatologist: string[];
  references: string[];
}

import React, { useState } from 'react';
import { ArrowRight, Check, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import heroAtelierImg from '../assets/images/skinverse_hero_atelier_1797227476393.jpg';
import serumFormulationImg from '../assets/images/skinverse_serum_formulation_1797227476249.jpg';
import type {
  AgeRange,
  BudgetPreference,
  SensitivityLevel,
  SkinProfile,
  SkinType,
  SkinversePage,
  SunExposureLevel,
} from '../types/skinverse';
import { ALL_SKIN_CONCERNS } from '../utils/skinverseStore';

interface LandingProps {
  profile: SkinProfile;
  onNavigate: (page: SkinversePage) => void;
}

export const LandingView: React.FC<LandingProps> = ({ profile, onNavigate }) => {
  return (
    <div className="space-y-16 pb-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4A6150] font-semibold">
            Personal Skincare Intelligence · Dermatological Education
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#1E1C1A] leading-[1.06] text-balance">
            Your personal dermatologist &amp; cosmetic scientist, refined.
          </h1>
          <p className="text-base sm:text-lg text-[#56504A] leading-relaxed max-w-xl">
            Understand your skin type, examine visible patterns across multi-angle photographs, decode product labels, and cultivate an unhurried, evidence-informed daily ritual.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(profile.onboardingCompleted ? 'dashboard' : 'onboarding')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium tracking-wide hover:bg-[#34302C] transition-colors cursor-pointer"
            >
              <span>{profile.onboardingCompleted ? 'Open Your Skin Studio' : 'Begin Guided Skin Assessment'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#D8CFC2] text-[#1E1C1A] text-sm font-medium hover:bg-[#F3EDE3] transition-colors cursor-pointer"
            >
              <span>Try Facial Skin Scanner</span>
            </button>
          </div>
          <div className="pt-4 border-t border-[#E6DED2] flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6B635B]">
            <span>Educational guidance only</span>
            <span>·</span>
            <span>Never diagnoses medical disease</span>
            <span>·</span>
            <span>Private browser storage with instant deletion</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative overflow-hidden bg-[#F3EDE3] border border-[#E4DDD1]">
            <img
              src={heroAtelierImg}
              alt="SKINVERSE serene dermatological skincare studio with travertine stone and botanical formulations"
              className="w-full h-[380px] sm:h-[460px] object-cover"
            />
            <div className="p-6 bg-[#FAF7F2]/95 border-t border-[#E4DDD1] grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B635B]">Analysis Scope</p>
                <p className="font-mono-tabular text-lg font-medium text-[#1E1C1A] mt-0.5">14 Visible Signs</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B635B]">Actives Library</p>
                <p className="font-mono-tabular text-lg font-medium text-[#1E1C1A] mt-0.5">16 Monographs</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B635B]">Safety Standard</p>
                <p className="font-mono-tabular text-lg font-medium text-[#4A6150] mt-0.5">AAD · DermNet</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E6DED2] pt-12">
        <div className="p-6 bg-[#F3EDE3]/60 border border-[#E6DED2] space-y-2.5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">01 · Multimodal Analysis</p>
          <h2 className="text-2xl font-medium text-[#1E1C1A]">Front, Left &amp; Right Views</h2>
          <p className="text-sm text-[#56504A] leading-relaxed">
            Pair natural-light photographs with structured questionnaire insights. Clearly separates live AI vision from transparent questionnaire-based estimates.
          </p>
        </div>
        <div className="p-6 bg-[#F3EDE3]/60 border border-[#E6DED2] space-y-2.5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">02 · Cosmetic Chemistry</p>
          <h2 className="text-2xl font-medium text-[#1E1C1A]">INCI Label &amp; Conflict Check</h2>
          <p className="text-sm text-[#56504A] leading-relaxed">
            Paste ingredient lists, scan packaging labels, compare two products side-by-side, and guard against overlapping acids or retinoids.
          </p>
        </div>
        <div className="p-6 bg-[#F3EDE3]/60 border border-[#E6DED2] space-y-2.5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">03 · Longitudinal Journal</p>
          <h2 className="text-2xl font-medium text-[#1E1C1A]">Realistic Routine &amp; Progress</h2>
          <p className="text-sm text-[#56504A] leading-relaxed">
            Track hydration, calm, breakouts, and weekly standardized photos across real 8–12 week biological skin renewal timelines.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F3EDE3] border border-[#E4DDD1] p-6 sm:p-10">
        <div className="lg:col-span-5">
          <img
            src={serumFormulationImg}
            alt="Frosted and amber skincare serum dropper bottles on travertine"
            className="w-full h-64 sm:h-72 object-cover border border-[#DFD7C8]"
          />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Transparent Skincare Boundaries</p>
          <h2 className="text-3xl font-medium text-[#1E1C1A]">Evidence-grounded education, never false diagnosis.</h2>
          <p className="text-sm text-[#56504A] leading-relaxed">
            SKINVERSE connects cosmetic formulation science with dermatological reference standards (AAD, DermNet, NHS, WHO). It never pretends to be a licensed human clinician, never prescribes prescription-only medications, and proactively flags changing moles, blistering, or severe reactions for in-person medical evaluation.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('education')}
              className="px-5 py-2.5 bg-[#FAF7F2] border border-[#D4CABD] text-xs font-medium uppercase tracking-wider text-[#1E1C1A] hover:bg-[#EAE2D6] cursor-pointer"
            >
              Explore 13 Dermatology Guides
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ingredients')}
              className="px-5 py-2.5 bg-[#FAF7F2] border border-[#D4CABD] text-xs font-medium uppercase tracking-wider text-[#1E1C1A] hover:bg-[#EAE2D6] cursor-pointer"
            >
              Browse 16 Active Ingredients
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

interface OnboardingAndProfileProps {
  mode: 'onboarding' | 'profile';
  profile: SkinProfile;
  onSaveProfile: (updated: SkinProfile, navigateAfter?: SkinversePage) => void;
  onClearAllData: () => void;
}

const SKIN_TYPES: Array<{ value: SkinType; label: string; desc: string }> = [
  { value: 'oily', label: 'Oily', desc: 'Visible midday shine across forehead, nose, and cheeks' },
  { value: 'dry', label: 'Dry', desc: 'Tightness after cleansing, occasional flaking or rough patches' },
  { value: 'combination', label: 'Combination', desc: 'Oily T-zone paired with normal or dry outer cheeks' },
  { value: 'normal', label: 'Normal', desc: 'Generally balanced oil and hydration without frequent reactivity' },
  { value: 'sensitive', label: 'Sensitive', desc: 'Flushes or stings easily with fragrances, cold air, or actives' },
];

const SENSITIVITY_LEVELS: Array<{ value: SensitivityLevel; label: string }> = [
  { value: 'low', label: 'Low — tolerates most products comfortably' },
  { value: 'moderate', label: 'Moderate — occasional stinging with strong acids' },
  { value: 'high', label: 'High — reacts easily to fragrance or actives' },
  { value: 'reactive', label: 'Reactive / Rosacea- or Eczema-prone' },
];

export const OnboardingAndProfileView: React.FC<OnboardingAndProfileProps> = ({
  mode,
  profile,
  onSaveProfile,
  onClearAllData,
}) => {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<SkinProfile>(profile);
  const [allergyInput, setAllergyInput] = useState(profile.allergies.join(', '));
  const [goalsInput, setGoalsInput] = useState(profile.goals.join(', '));
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const toggleConcern = (concern: string) => {
    setDraft((prev) => {
      const exists = prev.concerns.includes(concern);
      return {
        ...prev,
        concerns: exists ? prev.concerns.filter((c) => c !== concern) : [...prev.concerns, concern],
      };
    });
  };

  const finalizeAndSave = (nextPage?: SkinversePage) => {
    const cleaned: SkinProfile = {
      ...draft,
      allergies: allergyInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      goals: goalsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    onSaveProfile(cleaned, nextPage);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  if (mode === 'onboarding') {
    return (
      <div className="max-w-3xl mx-auto py-4 space-y-8">
        <div className="space-y-2 border-b border-[#E6DED2] pb-6">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
            <span>Guided Skin Assessment</span>
            <span className="font-mono-tabular">Step {step} of 3</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A]">
            {step === 1 && 'Establish your baseline skin biology'}
            {step === 2 && 'Select primary skin characteristics & sensitivities'}
            {step === 3 && 'Context: habits, environment & skincare goals'}
          </h1>
          <div className="h-1 bg-[#E6DED2] w-full overflow-hidden mt-3">
            <div className="h-full bg-[#4A6150] transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">First Name or Preferred Name</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g., Maya"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Age Range</label>
                <select
                  value={draft.ageRange}
                  onChange={(e) => setDraft({ ...draft, ageRange: e.target.value as AgeRange })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
                >
                  <option value="18-24">18–24</option>
                  <option value="25-34">25–34</option>
                  <option value="35-44">35–44</option>
                  <option value="45-54">45–54</option>
                  <option value="55+">55+</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs uppercase tracking-wider text-[#6B635B]">Primary Skin Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SKIN_TYPES.map((item) => {
                  const active = draft.skinType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setDraft({ ...draft, skinType: item.value })}
                      className={`text-left p-4 border transition-colors cursor-pointer ${
                        active ? 'bg-[#F3EDE3] border-[#4A6150]' : 'bg-white border-[#E6DED2] hover:border-[#C8A97E]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-[#1E1C1A]">{item.label}</span>
                        {active && <Check className="w-4 h-4 text-[#4A6150]" />}
                      </div>
                      <p className="text-xs text-[#6B635B] mt-1">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-2">
                Select Visible Skin Concerns (choose all that apply)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {ALL_SKIN_CONCERNS.map((concern) => {
                  const selected = draft.concerns.includes(concern);
                  return (
                    <button
                      key={concern}
                      type="button"
                      onClick={() => toggleConcern(concern)}
                      className={`text-left px-3 py-2.5 border text-xs transition-colors cursor-pointer ${
                        selected ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]' : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
                      }`}
                    >
                      {concern}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Skin Sensitivity</label>
                <select
                  value={draft.sensitivity}
                  onChange={(e) => setDraft({ ...draft, sensitivity: e.target.value as SensitivityLevel })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                >
                  {SENSITIVITY_LEVELS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Known Allergies or Avoided Ingredients</label>
                <input
                  type="text"
                  value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  placeholder="e.g., Fragrance, Limonene, Salicylates"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Daily Sun Exposure</label>
                <select
                  value={draft.sunExposure}
                  onChange={(e) => setDraft({ ...draft, sunExposure: e.target.value as SunExposureLevel })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                >
                  <option value="minimal">Minimal — mostly indoors</option>
                  <option value="moderate">Moderate — commuting &amp; errands</option>
                  <option value="high">High — frequent sunny midday exposure</option>
                  <option value="outdoor_daily">Outdoor daily work / sports</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Budget Preference for Suggestions</label>
                <select
                  value={draft.budgetPreference}
                  onChange={(e) => setDraft({ ...draft, budgetPreference: e.target.value as BudgetPreference })}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                >
                  <option value="budget_friendly">Budget-Friendly Essentials ($)</option>
                  <option value="balanced">Balanced Pharmacy &amp; Clinical ($$)</option>
                  <option value="premium">All Tiers Including Prestige ($$$)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Current Routine &amp; Product Usage</label>
              <textarea
                rows={2}
                value={draft.existingRoutine}
                onChange={(e) => setDraft({ ...draft, existingRoutine: e.target.value })}
                placeholder="Describe what you currently use morning & night"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Environmental Conditions</label>
                <input
                  type="text"
                  value={draft.environment}
                  onChange={(e) => setDraft({ ...draft, environment: e.target.value })}
                  placeholder="e.g., Dry heated indoor air, humid coastal city"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Lifestyle Habits</label>
                <input
                  type="text"
                  value={draft.lifestyleHabits}
                  onChange={(e) => setDraft({ ...draft, lifestyleHabits: e.target.value })}
                  placeholder="e.g., Gym workouts, 7h sleep, high screen time"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Personal Skincare Goals (comma-separated)</label>
              <input
                type="text"
                value={goalsInput}
                onChange={(e) => setGoalsInput(e.target.value)}
                placeholder="e.g., Calm redness, simplify routine, fade dark marks"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#E6DED2]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-5 py-2.5 border border-[#D8CFC2] text-sm text-[#1E1C1A] hover:bg-[#F3EDE3] cursor-pointer"
            >
              Previous
            </button>
          ) : (
            <span className="text-xs text-[#6B635B]">Stored privately in your browser</span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-6 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => finalizeAndSave('scanner')}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#4A6150] text-[#4A6150] text-sm font-medium hover:bg-[#F3EDE3] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Save &amp; Scan My Skin</span>
              </button>
              <button
                type="button"
                onClick={() => finalizeAndSave('dashboard')}
                className="px-6 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] cursor-pointer"
              >
                Complete Profile &amp; Open Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Full editable Skin Profile view (Page 3)
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DED2] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Personal Skin Profile</p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">
            {draft.name ? `${draft.name}'s Skin Dossier` : 'Your Skin Dossier'}
          </h1>
          <p className="text-sm text-[#6B635B] mt-1">
            Edit any attribute below—changes immediately refine your AI Dermatologist context, routine plan, and ingredient suitability flags.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedNotice && <span className="text-xs font-medium text-[#4A6150]">Profile saved</span>}
          <button
            type="button"
            onClick={() => finalizeAndSave()}
            className="px-6 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] cursor-pointer"
          >
            Save Profile Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Name</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Skin Type</label>
              <select
                value={draft.skinType}
                onChange={(e) => setDraft({ ...draft, skinType: e.target.value as SkinType })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                {SKIN_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Age Range</label>
              <select
                value={draft.ageRange}
                onChange={(e) => setDraft({ ...draft, ageRange: e.target.value as AgeRange })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                <option value="18-24">18–24</option>
                <option value="25-34">25–34</option>
                <option value="35-44">35–44</option>
                <option value="45-54">45–54</option>
                <option value="55+">55+</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Sensitivity</label>
              <select
                value={draft.sensitivity}
                onChange={(e) => setDraft({ ...draft, sensitivity: e.target.value as SensitivityLevel })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                {SENSITIVITY_LEVELS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Sun Exposure</label>
              <select
                value={draft.sunExposure}
                onChange={(e) => setDraft({ ...draft, sunExposure: e.target.value as SunExposureLevel })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                <option value="minimal">Minimal (mostly indoor)</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="outdoor_daily">Outdoor daily</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Budget Tier</label>
              <select
                value={draft.budgetPreference}
                onChange={(e) => setDraft({ ...draft, budgetPreference: e.target.value as BudgetPreference })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                <option value="budget_friendly">Budget-Friendly ($)</option>
                <option value="balanced">Balanced ($$)</option>
                <option value="premium">All Tiers ($$$)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-2">Tracked Skin Concerns</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_SKIN_CONCERNS.map((concern) => {
                const selected = draft.concerns.includes(concern);
                return (
                  <button
                    key={concern}
                    type="button"
                    onClick={() => toggleConcern(concern)}
                    className={`text-left px-3 py-2 border text-xs transition-colors cursor-pointer ${
                      selected ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]' : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
                    }`}
                  >
                    {concern}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Allergies / Avoided Ingredients</label>
              <input
                type="text"
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Personal Skincare Goals</label>
              <input
                type="text"
                value={goalsInput}
                onChange={(e) => setGoalsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Existing Routine</label>
              <textarea
                rows={3}
                value={draft.existingRoutine}
                onChange={(e) => setDraft({ ...draft, existingRoutine: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Current Products Used</label>
              <textarea
                rows={3}
                value={draft.currentProducts}
                onChange={(e) => setDraft({ ...draft, currentProducts: e.target.value })}
                placeholder="List cleansers, serums, prescriptions, or sunscreens currently in rotation"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Lifestyle Habits</label>
              <input
                type="text"
                value={draft.lifestyleHabits}
                onChange={(e) => setDraft({ ...draft, lifestyleHabits: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1.5">Environmental Conditions</label>
              <input
                type="text"
                value={draft.environment}
                onChange={(e) => setDraft({ ...draft, environment: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="p-6 bg-[#F3EDE3] border border-[#E4DDD1] space-y-3">
            <div className="flex items-center gap-2 text-[#4A6150]">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-semibold">Privacy &amp; Data Control</span>
            </div>
            <p className="text-xs text-[#56504A] leading-relaxed">
              Your profile, skin scan reports, progress journal, and saved product analyses stay inside your local browser storage. Photographs are sent to the Gemini API only when you explicitly consent to an analysis request and are never stored on a server database.
            </p>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#8C3B32] hover:underline cursor-pointer pt-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete all local skin profile, scan &amp; journal data</span>
              </button>
            ) : (
              <div className="p-3 bg-white border border-[#D8B4AF] space-y-2">
                <p className="text-xs text-[#8C3B32]">Confirm permanent deletion of all local SKINVERSE data on this device?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 bg-[#8C3B32] text-white text-xs cursor-pointer"
                  >
                    Yes, Delete All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 border border-[#D8CFC2] text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

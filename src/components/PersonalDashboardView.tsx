import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  FlaskConical,
  MessageSquareHeart,
  ScanFace,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  JournalEntry,
  RoutinePlan,
  SkinAnalysisReport,
  SkinProfile,
  SkinversePage,
} from '../types/skinverse';
import { getSmartProductRecommendations } from '../utils/skinverseStore';

interface DashboardProps {
  profile: SkinProfile;
  latestReport: SkinAnalysisReport | null;
  routine: RoutinePlan;
  journalEntries: JournalEntry[];
  completedMorning: boolean;
  completedNight: boolean;
  onToggleRoutine: (period: 'morning' | 'night') => void;
  onNavigate: (page: SkinversePage) => void;
}

export const PersonalDashboardView: React.FC<DashboardProps> = ({
  profile,
  latestReport,
  routine,
  journalEntries,
  completedMorning,
  completedNight,
  onToggleRoutine,
  onNavigate,
}) => {
  const recommendations = useMemo(() => getSmartProductRecommendations(profile), [profile]);
  const latestEntry = journalEntries[journalEntries.length - 1];

  const adherenceCount = useMemo(() => {
    const recent = journalEntries.slice(-7);
    if (recent.length === 0) return null;
    const totalDone = recent.reduce(
      (sum, e) => sum + (e.routineCompletedMorning ? 1 : 0) + (e.routineCompletedNight ? 1 : 0),
      0
    );
    return Math.round((totalDone / (recent.length * 2)) * 100);
  }, [journalEntries]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Personal Skincare Studio</p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">
            Welcome back{profile.name ? `, ${profile.name}` : ''}
          </h1>
          <p className="text-sm text-[#56504A] mt-1">
            Skin Type: <strong className="capitalize text-[#1E1C1A]">{profile.skinType}</strong> · Sensitivity:{' '}
            <strong className="capitalize text-[#1E1C1A]">{profile.sensitivity}</strong> · Primary Focus:{' '}
            <span className="text-[#1E1C1A]">{profile.concerns.slice(0, 3).join(', ') || 'Barrier & UV protection'}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="px-4 py-2 border border-[#D8CFC2] bg-white text-xs font-medium hover:bg-[#F3EDE3] cursor-pointer"
          >
            Edit Skin Profile
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider hover:bg-[#34302C] cursor-pointer"
          >
            <ScanFace className="w-3.5 h-3.5" />
            <span>New Skin Scan</span>
          </button>
        </div>
      </div>

      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#D8CFC2] space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#6B635B]">Latest Skin Assessment</p>
          <p className="text-xl font-medium text-[#1E1C1A]">
            {latestReport
              ? latestReport.source === 'ai_vision'
                ? 'AI Vision Report'
                : latestReport.source === 'ai_symptom_assessment'
                  ? 'AI Symptom Report'
                  : 'Symptom Estimate'
              : 'Not Run Yet'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate(latestReport ? 'report' : 'scanner')}
            className="text-xs text-[#4A6150] font-medium hover:underline cursor-pointer pt-1"
          >
            {latestReport ? 'Open Facial Map Report →' : 'Start First Scan →'}
          </button>
        </div>

        <div className="p-5 bg-white border border-[#D8CFC2] space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#6B635B]">Today's Ritual Checkoff</p>
          <p className="font-mono-tabular text-xl font-medium text-[#1E1C1A]">
            {(completedMorning ? 1 : 0) + (completedNight ? 1 : 0)} / 2 Completed
          </p>
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="text-xs text-[#4A6150] font-medium hover:underline cursor-pointer pt-1"
          >
            Customize Routine →
          </button>
        </div>

        <div className="p-5 bg-white border border-[#D8CFC2] space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#6B635B]">7-Day Routine Consistency</p>
          <p className="font-mono-tabular text-xl font-medium text-[#1E1C1A]">
            {adherenceCount !== null ? `${adherenceCount}%` : 'No Logs Yet'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs text-[#4A6150] font-medium hover:underline cursor-pointer pt-1"
          >
            {latestEntry ? `Last Hydr: ${latestEntry.hydrationScore}/10 →` : 'Log Today Check-In →'}
          </button>
        </div>

        <div className="p-5 bg-[#F3EDE3] border border-[#E4DDD1] space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#4A6150] font-semibold">Ask Personal Dermatologist</p>
          <p className="text-xl font-medium text-[#1E1C1A]">1-on-1 Guidance</p>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="text-xs text-[#1E1C1A] font-medium hover:underline cursor-pointer pt-1"
          >
            Open Consultation Chat →
          </button>
        </div>
      </div>

      {/* Main Grid: Today's Routine + Latest Scan Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#D8CFC2] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-3">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#4A6150]" />
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Today's Personalized Ritual</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="text-xs text-[#4A6150] font-medium hover:underline cursor-pointer"
              >
                Full Instructions
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-semibold text-[#8A6B3F]">Morning (AM)</span>
                  <button
                    type="button"
                    onClick={() => onToggleRoutine('morning')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 border text-[11px] cursor-pointer ${
                      completedMorning ? 'bg-[#4A6150] text-white border-[#4A6150]' : 'bg-white border-[#D8CFC2]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{completedMorning ? 'Done' : 'Check off'}</span>
                  </button>
                </div>
                <ol className="space-y-1.5 text-xs text-[#1E1C1A]">
                  {routine.morning.map((step, i) => (
                    <li key={step.id}>
                      <span className="font-mono-tabular text-[#6B635B] mr-1.5">{i + 1}.</span>
                      {step.customProductName || step.productType}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-semibold text-[#4A6150]">Night (PM)</span>
                  <button
                    type="button"
                    onClick={() => onToggleRoutine('night')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 border text-[11px] cursor-pointer ${
                      completedNight ? 'bg-[#4A6150] text-white border-[#4A6150]' : 'bg-white border-[#D8CFC2]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{completedNight ? 'Done' : 'Check off'}</span>
                  </button>
                </div>
                <ol className="space-y-1.5 text-xs text-[#1E1C1A]">
                  {routine.night.map((step, i) => (
                    <li key={step.id}>
                      <span className="font-mono-tabular text-[#6B635B] mr-1.5">{i + 1}.</span>
                      {step.customProductName || step.productType}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Transparent Smart Recommendations */}
          <div className="bg-white border border-[#D8CFC2] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-3">
              <div>
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Evidence-Informed Reference Formulations</h2>
                <p className="text-xs text-[#6B635B]">
                  Matched transparently to your {profile.skinType} skin, {profile.sensitivity} sensitivity, and {profile.budgetPreference.replace('_', ' ')} preference—never miracle promises.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('product_analyser')}
                className="text-xs text-[#4A6150] font-medium hover:underline cursor-pointer shrink-0"
              >
                Inspect Any INCI →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendations.map(({ product, matchReason, budgetFit }) => (
                <div key={product.id} className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-1.5">
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <span className="uppercase tracking-wider font-semibold text-[#4A6150]">
                      {product.brand} · {product.category}
                    </span>
                    <span className="font-mono-tabular text-[#1E1C1A]">${product.approxPriceUsd}</span>
                  </div>
                  <p className="text-sm font-medium text-[#1E1C1A]">{product.name}</p>
                  <p className="text-xs text-[#56504A]">{matchReason}</p>
                  <p className="text-[11px] text-[#6B635B]">
                    {product.fragranceFree ? 'Fragrance-free' : 'Contains fragrance'} · {budgetFit ? 'Within budget tier' : product.priceTier}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Latest Scan Summary + Workspace Directory */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F3EDE3] border border-[#E4DDD1] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-medium text-[#1E1C1A]">Latest Facial Observation Summary</h2>
              <Sparkles className="w-4 h-4 text-[#4A6150]" />
            </div>

            {latestReport ? (
              <div className="space-y-3 text-xs">
                <p className="font-semibold uppercase tracking-wider text-[#4A6150]">
                  {latestReport.source === 'ai_vision'
                    ? 'Live AI Vision Report'
                    : latestReport.source === 'ai_symptom_assessment'
                      ? 'Live AI Symptom Assessment (No Scan)'
                      : 'Local Symptom Estimate'}
                </p>
                {latestReport.likelyProblems?.[0] && (
                  <p className="text-sm font-medium text-[#1E1C1A]">
                    Primary Match: {latestReport.likelyProblems[0].patternName}
                  </p>
                )}
                <p className="text-[#56504A] leading-relaxed">{latestReport.summary}</p>
                <div className="space-y-1.5 pt-1">
                  {latestReport.observations
                    .filter((o) => o.severityLevel === 'Prominent' || o.severityLevel === 'Moderate')
                    .slice(0, 4)
                    .map((obs) => (
                      <div key={obs.characteristic} className="flex justify-between py-1.5 border-b border-[#DFD7C8]">
                        <span className="text-[#1E1C1A] font-medium">{obs.characteristic}</span>
                        <span className="font-mono-tabular text-[#6B635B]">{obs.severityLevel}</span>
                      </div>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E1C1A] hover:underline cursor-pointer pt-1"
                >
                  <span>Inspect Interactive Face Map</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-[#56504A]">
                <p>No skin analysis report yet. Upload a natural-light selfie or complete the guided assessment to map 14 visible characteristics.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="px-4 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium cursor-pointer"
                >
                  Launch Skin Scanner
                </button>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#D8CFC2] p-6 space-y-3">
            <h2 className="text-xl font-medium text-[#1E1C1A]">Explore SKINVERSE Tools</h2>
            <div className="divide-y divide-[#EFE9DF]">
              {[
                { page: 'chat' as SkinversePage, icon: MessageSquareHeart, title: 'Personal AI Dermatologist', sub: 'Ask questions tailored to your profile' },
                { page: 'ingredients' as SkinversePage, icon: FlaskConical, title: 'Ingredient Science & Pair Checker', sub: '16 monographs + active conflict testing' },
                { page: 'product_analyser' as SkinversePage, icon: Sparkles, title: 'Product INCI & Label Analyser', sub: 'Paste ingredients, scan labels, compare two' },
                { page: 'progress' as SkinversePage, icon: TrendingUp, title: 'Skin Progress Tracker', sub: 'Daily logs, trend charts & before/after photos' },
                { page: 'education' as SkinversePage, icon: BookOpen, title: 'Dermatology Education Library', sub: '13 cosmetic & medical condition guides' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => onNavigate(item.page)}
                    className="w-full py-3 flex items-center justify-between text-left hover:bg-[#FAF7F2] px-1 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-[#4A6150]" />
                      <div>
                        <p className="text-sm font-medium text-[#1E1C1A]">{item.title}</p>
                        <p className="text-xs text-[#6B635B]">{item.sub}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8A8178]" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

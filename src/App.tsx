import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Menu, ScanFace, X } from 'lucide-react';
import { CosmetologistAndIngredientsView } from './components/CosmetologistAndIngredients';
import { EducationLibraryView } from './components/EducationLibraryView';
import { LandingView, OnboardingAndProfileView } from './components/LandingAndOnboarding';
import { PersonalDashboardView } from './components/PersonalDashboardView';
import { PersonalDermatologistChatView } from './components/PersonalDermatologistChat';
import { ProductAnalyserView } from './components/ProductAnalyserView';
import { ProgressTrackerView } from './components/ProgressTrackerView';
import { RoutineBuilderView } from './components/RoutineBuilderView';
import { SkinAnalysisReportView, SkinScannerView } from './components/SkinScannerAndReport';
import type {
  ChatMessage,
  JournalEntry,
  ProductAnalysisResult,
  RoutinePlan,
  SkinAnalysisReport,
  SkinProfile,
  SkinversePage,
} from './types/skinverse';
import {
  buildPersonalizedRoutine,
  clearReportImagesOnly,
  DEFAULT_PROFILE,
  deleteAllLocalSkinData,
  loadChatHistory,
  loadJournalEntries,
  loadProductAnalyses,
  loadProfile,
  loadReports,
  loadRoutine,
  saveChatHistory,
  saveJournalEntries,
  saveProductAnalysis,
  saveProfile,
  saveReport,
  saveRoutine,
} from './utils/skinverseStore';

const ALL_PAGES_DIRECTORY: Array<{ page: SkinversePage; label: string; group: string }> = [
  { page: 'dashboard', label: 'Personal Dashboard', group: 'Studio' },
  { page: 'scanner', label: 'AI Skin Scanner', group: 'Analysis' },
  { page: 'report', label: 'Skin Analysis Report', group: 'Analysis' },
  { page: 'chat', label: 'Personal Dermatologist', group: 'Guidance' },
  { page: 'routine', label: 'Routine Builder', group: 'Care' },
  { page: 'product_analyser', label: 'Product Analyser', group: 'Science' },
  { page: 'ingredients', label: 'Ingredient Library (16)', group: 'Science' },
  { page: 'progress', label: 'Skin Progress Tracker', group: 'Tracking' },
  { page: 'education', label: 'Educational Library (13)', group: 'Guidance' },
  { page: 'profile', label: 'Skin Profile & Privacy', group: 'Studio' },
  { page: 'onboarding', label: 'Skin Assessment', group: 'Studio' },
  { page: 'landing', label: 'Studio Overview', group: 'Studio' },
];

export default function App() {
  const [profile, setProfile] = useState<SkinProfile>(() => loadProfile());
  const [reports, setReports] = useState<SkinAnalysisReport[]>(() => loadReports());
  const [routine, setRoutine] = useState<RoutinePlan>(() => loadRoutine() ?? buildPersonalizedRoutine(loadProfile(), loadReports()[0] ?? null));
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [productAnalyses, setProductAnalyses] = useState<ProductAnalysisResult[]>(() => loadProductAnalyses());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => loadJournalEntries());

  const [currentPage, setCurrentPage] = useState<SkinversePage>(() =>
    loadProfile().onboardingCompleted ? 'dashboard' : 'landing'
  );
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (active && typeof data?.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const latestReport = reports[0] ?? null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntry = useMemo(() => journalEntries.find((e) => e.date === todayStr), [journalEntries, todayStr]);
  const completedMorning = Boolean(todayEntry?.routineCompletedMorning);
  const completedNight = Boolean(todayEntry?.routineCompletedNight);

  const navigate = (page: SkinversePage) => {
    setCurrentPage(page);
    setStudioMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = (updated: SkinProfile, nextPage?: SkinversePage) => {
    const saved = saveProfile(updated);
    setProfile(saved);
    const refreshedRoutine = buildPersonalizedRoutine(saved, latestReport);
    setRoutine(saveRoutine(refreshedRoutine));
    if (nextPage) navigate(nextPage);
  };

  const handleReportGenerated = (report: SkinAnalysisReport) => {
    const updated = saveReport(report);
    setReports(updated);
    const refreshedRoutine = buildPersonalizedRoutine(profile, report);
    setRoutine(saveRoutine(refreshedRoutine));
    navigate('report');
  };

  const handleDeleteReportImages = () => {
    setReports(clearReportImagesOnly());
  };

  const handleToggleRoutine = (period: 'morning' | 'night') => {
    const existing = journalEntries.find((e) => e.date === todayStr);
    const updatedEntry: JournalEntry = existing
      ? {
          ...existing,
          routineCompletedMorning:
            period === 'morning' ? !existing.routineCompletedMorning : existing.routineCompletedMorning,
          routineCompletedNight: period === 'night' ? !existing.routineCompletedNight : existing.routineCompletedNight,
        }
      : {
          id: `log_${Date.now()}`,
          date: todayStr,
          acneScore: 3,
          pigmentationScore: 4,
          hydrationScore: 7,
          routineCompletedMorning: period === 'morning',
          routineCompletedNight: period === 'night',
          reactionsOrIrritation: '',
          notes: 'Routine checkoff logged from SKINVERSE.',
        };
    const next = saveJournalEntries([...journalEntries.filter((e) => e.date !== todayStr), updatedEntry]);
    setJournalEntries(next);
  };

  const handleClearAllData = () => {
    deleteAllLocalSkinData();
    setProfile(DEFAULT_PROFILE);
    setReports([]);
    setRoutine(buildPersonalizedRoutine(DEFAULT_PROFILE, null));
    setChatMessages([]);
    setProductAnalyses([]);
    setJournalEntries([]);
    navigate('landing');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1C1A]">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DED2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate(profile.onboardingCompleted ? 'dashboard' : 'landing')}
            className="text-left cursor-pointer shrink-0"
          >
            <span className="font-editorial text-2xl tracking-[0.14em] font-semibold text-[#1E1C1A]">
              SKINVERSE
            </span>
          </button>

          {/* Zone 2: Concise Primary Links + All-Views Menu */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium tracking-wide text-[#56504A]">
            {[
              { page: 'dashboard' as SkinversePage, label: 'Dashboard' },
              { page: 'chat' as SkinversePage, label: 'AI Dermatologist' },
              { page: 'routine' as SkinversePage, label: 'Routine' },
              { page: 'product_analyser' as SkinversePage, label: 'Products' },
              { page: 'progress' as SkinversePage, label: 'Progress' },
            ].map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => navigate(item.page)}
                className={`whitespace-nowrap py-1 transition-colors cursor-pointer ${
                  currentPage === item.page
                    ? 'text-[#1E1C1A] border-b border-[#1E1C1A]'
                    : 'hover:text-[#1E1C1A]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => setStudioMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1 whitespace-nowrap py-1 hover:text-[#1E1C1A] cursor-pointer"
              >
                <span>All Studios</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {studioMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white border border-[#D8CFC2] shadow-lg py-2 z-50">
                  {ALL_PAGES_DIRECTORY.map((entry) => (
                    <button
                      key={entry.page}
                      type="button"
                      onClick={() => navigate(entry.page)}
                      className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between hover:bg-[#FAF7F2] cursor-pointer ${
                        currentPage === entry.page ? 'font-semibold text-[#4A6150] bg-[#FAF7F2]' : 'text-[#1E1C1A]'
                      }`}
                    >
                      <span>{entry.label}</span>
                      <span className="text-[10px] text-[#8A8178] uppercase">{entry.group}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Single Primary CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium tracking-wide hover:bg-[#34302C] transition-colors cursor-pointer"
            >
              <ScanFace className="w-3.5 h-3.5" />
              <span>Scan My Skin</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioMenuOpen((o) => !o)}
              className="lg:hidden p-2 border border-[#D8CFC2] bg-white cursor-pointer"
              aria-label="Open navigation menu"
            >
              {studioMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {studioMenuOpen && (
          <div className="lg:hidden border-t border-[#E6DED2] bg-white px-4 py-3 grid grid-cols-2 gap-1.5">
            {ALL_PAGES_DIRECTORY.map((entry) => (
              <button
                key={entry.page}
                type="button"
                onClick={() => navigate(entry.page)}
                className={`px-3 py-2 text-left text-xs border cursor-pointer ${
                  currentPage === entry.page
                    ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]'
                    : 'bg-[#FAF7F2] text-[#1E1C1A] border-[#E6DED2]'
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {currentPage === 'landing' && <LandingView profile={profile} onNavigate={navigate} />}

        {currentPage === 'onboarding' && (
          <OnboardingAndProfileView
            mode="onboarding"
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onClearAllData={handleClearAllData}
          />
        )}

        {currentPage === 'profile' && (
          <OnboardingAndProfileView
            mode="profile"
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onClearAllData={handleClearAllData}
          />
        )}

        {currentPage === 'dashboard' && (
          <PersonalDashboardView
            profile={profile}
            latestReport={latestReport}
            routine={routine}
            journalEntries={journalEntries}
            completedMorning={completedMorning}
            completedNight={completedNight}
            onToggleRoutine={handleToggleRoutine}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'scanner' && (
          <SkinScannerView
            profile={profile}
            aiConfigured={aiConfigured}
            onReportGenerated={handleReportGenerated}
          />
        )}

        {currentPage === 'report' && (
          <SkinAnalysisReportView
            report={latestReport}
            profile={profile}
            onReportGenerated={handleReportGenerated}
            onDeleteReportImages={handleDeleteReportImages}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'chat' && (
          <PersonalDermatologistChatView
            profile={profile}
            latestReport={latestReport}
            messages={chatMessages}
            aiConfigured={aiConfigured}
            onUpdateMessages={(next) => {
              setChatMessages(next);
              saveChatHistory(next);
            }}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'ingredients' && <CosmetologistAndIngredientsView />}

        {currentPage === 'routine' && (
          <RoutineBuilderView
            profile={profile}
            latestReport={latestReport}
            routine={routine}
            completedTodayMorning={completedMorning}
            completedTodayNight={completedNight}
            onSaveRoutine={(plan) => setRoutine(saveRoutine(plan))}
            onToggleCompletion={handleToggleRoutine}
          />
        )}

        {currentPage === 'product_analyser' && (
          <ProductAnalyserView
            profile={profile}
            savedAnalyses={productAnalyses}
            aiConfigured={aiConfigured}
            onSaveAnalysis={(item) => setProductAnalyses(saveProductAnalysis(item))}
          />
        )}

        {currentPage === 'progress' && (
          <ProgressTrackerView
            entries={journalEntries}
            onSaveEntries={(next) => setJournalEntries(saveJournalEntries(next))}
          />
        )}

        {currentPage === 'education' && <EducationLibraryView onNavigate={navigate} />}
      </main>

      <footer className="border-t border-[#E6DED2] bg-[#F3EDE3]/60 py-6 px-4 sm:px-6 text-xs text-[#6B635B]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p>
            <strong className="text-[#1E1C1A]">SKINVERSE</strong> · Personal Skincare &amp; Dermatological Education Platform. Not a substitute for professional medical diagnosis or prescription care.
          </p>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => navigate('education')} className="hover:underline cursor-pointer">
              13 Reference Guides
            </button>
            <button type="button" onClick={() => navigate('ingredients')} className="hover:underline cursor-pointer">
              16 Ingredients
            </button>
            <button type="button" onClick={() => navigate('profile')} className="hover:underline cursor-pointer">
              Privacy &amp; Data Deletion
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { BookOpen, Search, ShieldAlert } from 'lucide-react';
import { EDUCATION_TOPICS } from '../data/education';
import type { EducationTopic, SkinversePage } from '../types/skinverse';

interface EducationProps {
  onNavigate: (page: SkinversePage) => void;
}

export const EducationLibraryView: React.FC<EducationProps> = ({ onNavigate }) => {
  const [filterClass, setFilterClass] = useState<'all' | EducationTopic['classification']>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(EDUCATION_TOPICS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDUCATION_TOPICS.filter((t) => {
      if (filterClass !== 'all' && t.classification !== filterClass) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.overview.toLowerCase().includes(q)
      );
    });
  }, [filterClass, query]);

  const activeTopic = EDUCATION_TOPICS.find((t) => t.id === selectedId) ?? filtered[0] ?? EDUCATION_TOPICS[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
            Evidence-Based Skincare &amp; Dermatology Library
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">
            13 Essential Skin, Hair, Nail &amp; Cosmetic Science Guides
          </h1>
          <p className="text-sm text-[#56504A] mt-1 max-w-2xl">
            Every guide separates everyday cosmetic skincare from medical dermatology conditions requiring physician diagnosis, grounded in AAD, DermNet NZ, NHS, and WHO standards.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="px-5 py-2.5 border border-[#D8CFC2] bg-white text-xs font-medium uppercase tracking-wider hover:bg-[#F3EDE3] cursor-pointer"
        >
          Ask Personal AI Dermatologist →
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6B635B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics (acne, rosacea, fungal, nails, barrier, SPF)..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D8CFC2] text-sm"
          />
        </div>
        {(['all', 'Medical Skin Condition', 'Cosmetic Concern', 'Cosmetic & Preventive Science'] as const).map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => setFilterClass(cls)}
            className={`px-3.5 py-2 border text-xs cursor-pointer transition-colors ${
              filterClass === cls ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]' : 'bg-white border-[#D8CFC2] hover:bg-[#F3EDE3]'
            }`}
          >
            {cls === 'all' ? 'All 13 Topics' : cls}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 border border-[#E6DED2] bg-white divide-y divide-[#EFE9DF] max-h-[600px] overflow-y-auto">
          {filtered.map((topic) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                  active ? 'bg-[#1E1C1A] text-[#FAF7F2]' : 'hover:bg-[#FAF7F2] text-[#1E1C1A]'
                }`}
              >
                <p className={`text-[10px] uppercase tracking-wider font-semibold ${active ? 'text-[#C8A97E]' : 'text-[#4A6150]'}`}>
                  {topic.classification}
                </p>
                <p className="text-sm font-medium mt-0.5">{topic.title}</p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-8 bg-white border border-[#D8CFC2] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E6DED2] pb-4 space-y-1">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{activeTopic.classification}</span>
            </div>
            <h2 className="text-3xl font-medium text-[#1E1C1A]">{activeTopic.title}</h2>
            <p className="text-sm text-[#6B635B]">{activeTopic.subtitle}</p>
          </div>

          <p className="text-sm text-[#1E1C1A] leading-relaxed">{activeTopic.overview}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <h3 className="uppercase tracking-wider font-semibold text-[#1E1C1A]">Typical Signs</h3>
              <ul className="space-y-1.5 text-[#56504A] list-disc list-inside leading-relaxed">
                {activeTopic.commonSigns.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="uppercase tracking-wider font-semibold text-[#1E1C1A]">Underlying Causes</h3>
              <ul className="space-y-1.5 text-[#56504A] list-disc list-inside leading-relaxed">
                {activeTopic.rootCauses.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-5 bg-[#FAF7F2] border border-[#E6DED2] space-y-2 text-xs">
            <h3 className="uppercase tracking-wider font-semibold text-[#4A6150]">Evidence-Based Supportive Care</h3>
            <ul className="space-y-1.5 text-[#1E1C1A] list-disc list-inside leading-relaxed">
              {activeTopic.evidenceBasedCare.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 bg-[#FDF3F2] border border-[#DFB9B5] space-y-2 text-xs">
            <h3 className="uppercase tracking-wider font-semibold text-[#8C3B32] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>When To Seek A Board-Certified Dermatologist</span>
            </h3>
            <ul className="space-y-1.5 text-[#6B2720] list-disc list-inside leading-relaxed">
              {activeTopic.whenToSeeDermatologist.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#EFE9DF] pt-3 text-[11px] text-[#6B635B]">
            <strong>Reference Sources:</strong> {activeTopic.references.join(' · ')}
          </div>
        </article>
      </div>
    </div>
  );
};

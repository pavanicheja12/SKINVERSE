import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FlaskConical, Search } from 'lucide-react';
import botanicalLabImg from '../assets/images/skinverse_botanical_lab_1797227476672.jpg';
import { INGREDIENTS_LIBRARY, checkIngredientPair } from '../data/ingredients';
import type { CompatibilityLevel, IngredientEntry } from '../types/skinverse';

export const CosmetologistAndIngredientsView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INGREDIENTS_LIBRARY[0].id);
  const [pairA, setPairA] = useState<string>('retinoids');
  const [pairB, setPairB] = useState<string>('glycolic_acid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INGREDIENTS_LIBRARY;
    return INGREDIENTS_LIBRARY.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.concernsHelped.some((c) => c.toLowerCase().includes(q))
    );
  }, [query]);

  const activeIngredient: IngredientEntry =
    INGREDIENTS_LIBRARY.find((i) => i.id === selectedId) ?? INGREDIENTS_LIBRARY[0];

  const pairResult = useMemo(() => checkIngredientPair(pairA, pairB), [pairA, pairB]);

  const levelTone: Record<CompatibilityLevel, { text: string; border: string; bg: string }> = {
    synergistic: { text: 'text-[#35523D]', border: 'border-[#B9CBBF]', bg: 'bg-[#F1F6F2]' },
    compatible: { text: 'text-[#1E1C1A]', border: 'border-[#D8CFC2]', bg: 'bg-[#FAF7F2]' },
    caution_alternate: { text: 'text-[#8A5A19]', border: 'border-[#DFC79F]', bg: 'bg-[#FDF8EE]' },
    avoid_same_routine: { text: 'text-[#8C3B32]', border: 'border-[#DFB9B5]', bg: 'bg-[#FDF3F2]' },
  };

  const activeTone = levelTone[pairResult.level];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#E6DED2] pb-8">
        <div className="lg:col-span-7 space-y-2.5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
            Cosmetologist &amp; Formulation Science
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A]">
            Cosmetic Ingredient Encyclopedia &amp; Compatibility Lab
          </h1>
          <p className="text-sm text-[#56504A] leading-relaxed max-w-2xl">
            Explore mechanisms, target skin concerns, irritation thresholds, and safe layering rules across all 16 core cosmetic and dermatologic actives.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src={botanicalLabImg}
            alt="Cosmetic science laboratory bottles featuring niacinamide and soothing botanicals"
            className="w-full h-44 object-cover border border-[#D8CFC2]"
          />
        </div>
      </div>

      {/* Interactive Pair Compatibility Checker */}
      <section className="p-6 bg-[#F3EDE3] border border-[#E4DDD1] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#4A6150]" />
            <h2 className="text-2xl font-medium text-[#1E1C1A]">Ingredient Combination Checker</h2>
          </div>
          <span className="text-xs text-[#6B635B]">Test whether two actives belong in the same routine step or separate nights</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">First Ingredient</label>
            <select
              value={pairA}
              onChange={(e) => setPairA(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
            >
              {INGREDIENTS_LIBRARY.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Second Ingredient</label>
            <select
              value={pairB}
              onChange={(e) => setPairB(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#D8CFC2] text-sm"
            >
              {INGREDIENTS_LIBRARY.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={`p-4 border ${activeTone.border} ${activeTone.bg} flex items-start gap-3`}>
          {pairResult.level === 'avoid_same_routine' || pairResult.level === 'caution_alternate' ? (
            <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${activeTone.text}`} />
          ) : (
            <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${activeTone.text}`} />
          )}
          <div>
            <p className={`text-sm font-semibold ${activeTone.text}`}>{pairResult.headline}</p>
            <p className="text-sm text-[#1E1C1A] mt-0.5">{pairResult.guidance}</p>
          </div>
        </div>
      </section>

      {/* 16 Ingredient Monographs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B635B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 16 active ingredients..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
            />
          </div>

          <div className="border border-[#E6DED2] bg-white divide-y divide-[#EFE9DF] max-h-[540px] overflow-y-auto">
            {filtered.map((item) => {
              const active = item.id === activeIngredient.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#1E1C1A] text-[#FAF7F2]' : 'hover:bg-[#FAF7F2] text-[#1E1C1A]'
                  }`}
                >
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className={`text-[11px] mt-0.5 ${active ? 'text-[#D8CFC2]' : 'text-[#6B635B]'}`}>
                    {item.category} · Irritation: {item.irritationPotential}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#D8CFC2] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E6DED2] pb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
                {activeIngredient.category}
              </p>
              <h2 className="text-3xl font-medium text-[#1E1C1A] mt-1">{activeIngredient.name}</h2>
            </div>
            <span className="font-mono-tabular text-xs text-[#6B635B]">
              Irritation Potential: <strong className="text-[#1E1C1A]">{activeIngredient.irritationPotential}</strong>
            </span>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-[#6B635B] font-semibold mb-1">What It Does</h3>
              <p className="text-[#1E1C1A] leading-relaxed">{activeIngredient.whatItDoes}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#6B635B] font-semibold mb-1.5">Skin Concerns Helped</h3>
                <ul className="space-y-1 text-[#1E1C1A] list-disc list-inside">
                  {activeIngredient.concernsHelped.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#6B635B] font-semibold mb-1.5">Suitable Skin Types</h3>
                <ul className="space-y-1 text-[#1E1C1A] list-disc list-inside">
                  {activeIngredient.suitableSkinTypes.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-3">
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#4A6150] font-semibold">How To Use It</h3>
                <p className="text-[#1E1C1A] mt-0.5 leading-relaxed">{activeIngredient.usageGuidance}</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#8A5A19] font-semibold">Precautions</h3>
                <p className="text-[#56504A] mt-0.5 leading-relaxed">{activeIngredient.precautions}</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#8C3B32] font-semibold">Combining Cautions</h3>
                <p className="text-[#56504A] mt-0.5 leading-relaxed">{activeIngredient.combiningCautions}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-[#6B635B] font-semibold mb-1">Evidence &amp; Clinical Context</h3>
              <p className="text-xs text-[#56504A] leading-relaxed">{activeIngredient.evidenceSummary}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

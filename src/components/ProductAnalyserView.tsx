import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Columns2, FlaskConical, Search, Sparkles, Upload } from 'lucide-react';
import { CURATED_PRODUCTS } from '../data/products';
import type { CuratedProduct, ProductAnalysisResult, SkinProfile } from '../types/skinverse';
import { analyzeProductLocally, compressImageToDataUrl } from '../utils/skinverseStore';

interface ProductAnalyserProps {
  profile: SkinProfile;
  savedAnalyses: ProductAnalysisResult[];
  aiConfigured: boolean | null;
  onSaveAnalysis: (item: ProductAnalysisResult) => void;
}

export const ProductAnalyserView: React.FC<ProductAnalyserProps> = ({
  profile,
  savedAnalyses,
  aiConfigured,
  onSaveAnalysis,
}) => {
  const [tab, setTab] = useState<'paste' | 'catalog' | 'label_image' | 'compare'>('paste');
  const [productNameInput, setProductNameInput] = useState('');
  const [ingredientsInput, setIngredientsInput] = useState('');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [compareLeftId, setCompareLeftId] = useState<string>(CURATED_PRODUCTS[0].id);
  const [compareRightId, setCompareRightId] = useState<string>(CURATED_PRODUCTS[CURATED_PRODUCTS.length - 1].id);

  const [activeResult, setActiveResult] = useState<ProductAnalysisResult | null>(savedAnalyses[0] ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const labelInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    if (!q) return CURATED_PRODUCTS;
    return CURATED_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.ingredients.some((i) => i.toLowerCase().includes(q))
    );
  }, [catalogQuery]);

  const handleAnalyzeText = async (name: string, text: string, preferLocalOnly = false) => {
    setErrorMsg(null);
    if (!text.trim()) {
      setErrorMsg('Please paste an exact INCI ingredient list to evaluate.');
      return;
    }

    if (preferLocalOnly || !aiConfigured) {
      const localRes = analyzeProductLocally(name, text, profile);
      setActiveResult(localRes);
      onSaveAnalysis(localRes);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/analyze-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'text',
          productName: name,
          ingredientsText: text,
          profile,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        const localFallback = analyzeProductLocally(name, text, profile);
        setActiveResult(localFallback);
        onSaveAnalysis(localFallback);
        return;
      }
      const result: ProductAnalysisResult = {
        id: `prod_${Date.now()}`,
        source: 'ai_cosmetologist',
        analyzedAt: new Date().toISOString(),
        detectedProductName: payload.detectedProductName || name || 'Submitted Formulation',
        extractedIngredients: Array.isArray(payload.extractedIngredients) ? payload.extractedIngredients : [],
        keyActives: Array.isArray(payload.keyActives) ? payload.keyActives : [],
        potentialBenefits: Array.isArray(payload.potentialBenefits) ? payload.potentialBenefits : [],
        potentialIrritants: Array.isArray(payload.potentialIrritants) ? payload.potentialIrritants : [],
        fragranceAndAllergens: Array.isArray(payload.fragranceAndAllergens) ? payload.fragranceAndAllergens : [],
        suitabilityConsiderations: payload.suitabilityConsiderations || '',
        usagePrecautions: payload.usagePrecautions || '',
        confidenceNote: payload.confidenceNote || 'Analyzed strictly from your submitted ingredient list.',
      };
      setActiveResult(result);
      onSaveAnalysis(result);
    } catch {
      const localFallback = analyzeProductLocally(name, text, profile);
      setActiveResult(localFallback);
      onSaveAnalysis(localFallback);
    } finally {
      setLoading(false);
    }
  };

  const handleLabelImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const compressed = await compressImageToDataUrl(file, 960, 0.82);
      const res = await fetch('/api/analyze-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'label_image',
          imageMimeType: compressed.mimeType,
          imageBase64: compressed.base64,
          profile,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(
          payload?.code === 'AI_NOT_CONFIGURED'
            ? 'Label photo OCR requires GEMINI_API_KEY in Secrets. Please paste the ingredient list into the Text Analyser tab instead.'
            : payload?.error || 'Unable to read product label image.'
        );
        return;
      }
      const result: ProductAnalysisResult = {
        id: `prod_${Date.now()}`,
        source: 'ai_cosmetologist',
        analyzedAt: new Date().toISOString(),
        detectedProductName: payload.detectedProductName || 'Uploaded Product Label',
        extractedIngredients: Array.isArray(payload.extractedIngredients) ? payload.extractedIngredients : [],
        keyActives: Array.isArray(payload.keyActives) ? payload.keyActives : [],
        potentialBenefits: Array.isArray(payload.potentialBenefits) ? payload.potentialBenefits : [],
        potentialIrritants: Array.isArray(payload.potentialIrritants) ? payload.potentialIrritants : [],
        fragranceAndAllergens: Array.isArray(payload.fragranceAndAllergens) ? payload.fragranceAndAllergens : [],
        suitabilityConsiderations: payload.suitabilityConsiderations || '',
        usagePrecautions: payload.usagePrecautions || '',
        confidenceNote: payload.confidenceNote || 'Extracted strictly from visible label text.',
      };
      setActiveResult(result);
      onSaveAnalysis(result);
    } catch {
      setErrorMsg('Could not process label image.');
    } finally {
      setLoading(false);
    }
  };

  const compareLeft = CURATED_PRODUCTS.find((p) => p.id === compareLeftId) ?? CURATED_PRODUCTS[0];
  const compareRight = CURATED_PRODUCTS.find((p) => p.id === compareRightId) ?? CURATED_PRODUCTS[1];

  const compareLeftParsed = useMemo(
    () => analyzeProductLocally(`${compareLeft.brand} ${compareLeft.name}`, compareLeft.ingredients.join(', '), profile),
    [compareLeft, profile]
  );
  const compareRightParsed = useMemo(
    () => analyzeProductLocally(`${compareRight.brand} ${compareRight.name}`, compareRight.ingredients.join(', '), profile),
    [compareRight, profile]
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Cosmetic Formulation Intelligence</p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">Product &amp; Ingredient Analyser</h1>
          <p className="text-sm text-[#56504A] mt-1 max-w-2xl">
            Inspect INCI ingredient lists, scan bottle labels, evaluate curated reference formulas, or compare two products side-by-side against your {profile.skinType} skin profile. Never invents unlisted ingredients.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'paste', label: 'Paste INCI List' },
            { id: 'catalog', label: 'Curated Products' },
            { id: 'label_image', label: 'Label Photo OCR' },
            { id: 'compare', label: 'Compare Two' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 border text-xs font-medium cursor-pointer transition-colors ${
                tab === item.id ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]' : 'bg-white border-[#D8CFC2] hover:bg-[#F3EDE3]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'compare' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F3EDE3] border border-[#E4DDD1] p-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Product A</label>
              <select
                value={compareLeftId}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                {CURATED_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name} ({p.priceTier})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Product B</label>
              <select
                value={compareRightId}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-[#D8CFC2] text-sm"
              >
                {CURATED_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name} ({p.priceTier})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { product: compareLeft, parsed: compareLeftParsed },
              { product: compareRight, parsed: compareRightParsed },
            ].map(({ product, parsed }, idx) => (
              <div key={`${product.id}-${idx}`} className="bg-white border border-[#D8CFC2] p-6 space-y-4">
                <div className="flex items-start justify-between border-b border-[#EFE9DF] pb-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#4A6150] font-semibold">
                      {product.brand} · {product.category}
                    </p>
                    <h2 className="text-2xl font-medium text-[#1E1C1A]">{product.name}</h2>
                  </div>
                  <span className="font-mono-tabular text-sm font-medium text-[#1E1C1A]">${product.approxPriceUsd}</span>
                </div>

                <div className="text-xs space-y-2.5">
                  <p>
                    <strong className="text-[#1E1C1A]">Key Actives:</strong> {parsed.keyActives.join(', ')}
                  </p>
                  <p>
                    <strong className="text-[#1E1C1A]">Fragrance / Allergens:</strong>{' '}
                    {parsed.fragranceAndAllergens.length > 0 ? (
                      <span className="text-[#8C3B32]">{parsed.fragranceAndAllergens.join(', ')}</span>
                    ) : (
                      <span className="text-[#4A6150]">None detected in INCI list</span>
                    )}
                  </p>
                  <p>
                    <strong className="text-[#1E1C1A]">Potential Irritants:</strong>{' '}
                    {parsed.potentialIrritants.length > 0 ? parsed.potentialIrritants.join('; ') : 'Low irritation profile'}
                  </p>
                  <p className="p-3 bg-[#FAF7F2] border border-[#E6DED2] text-[#56504A]">
                    <strong className="text-[#1E1C1A]">Profile Fit:</strong> {parsed.suitabilityConsiderations}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left input workspace */}
          <div className="lg:col-span-5 space-y-4">
            {tab === 'paste' && (
              <div className="bg-white border border-[#D8CFC2] p-5 space-y-4">
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Paste Product INCI List</h2>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Product Name (optional)</label>
                  <input
                    type="text"
                    value={productNameInput}
                    onChange={(e) => setProductNameInput(e.target.value)}
                    placeholder="e.g., Barrier Soothing Serum"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">
                    Full Ingredient List (comma or line separated)
                  </label>
                  <textarea
                    rows={6}
                    value={ingredientsInput}
                    onChange={(e) => setIngredientsInput(e.target.value)}
                    placeholder="Aqua, Glycerin, Niacinamide, Panthenol, Ceramide NP, Phenoxyethanol..."
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-xs font-mono-tabular"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleAnalyzeText(productNameInput, ingredientsInput, false)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{loading ? 'Analyzing Formulation...' : aiConfigured ? 'Analyze With AI Cosmetologist' : 'Analyze With Verified Local INCI Parser'}</span>
                  </button>
                  {aiConfigured && (
                    <button
                      type="button"
                      onClick={() => handleAnalyzeText(productNameInput, ingredientsInput, true)}
                      className="w-full py-2 border border-[#D8CFC2] text-xs text-[#56504A] hover:bg-[#FAF7F2] cursor-pointer"
                    >
                      Run Instant Local INCI Check
                    </button>
                  )}
                </div>
              </div>
            )}

            {tab === 'catalog' && (
              <div className="bg-white border border-[#D8CFC2] p-5 space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6B635B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={catalogQuery}
                    onChange={(e) => setCatalogQuery(e.target.value)}
                    placeholder="Search cleansers, SPF, niacinamide, BHA..."
                    className="w-full pl-9 pr-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                  />
                </div>
                <div className="divide-y divide-[#EFE9DF] max-h-[440px] overflow-y-auto">
                  {filteredCatalog.map((prod: CuratedProduct) => (
                    <div key={prod.id} className="py-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#4A6150] font-semibold uppercase tracking-wider">
                            {prod.brand} · {prod.category}
                          </p>
                          <p className="text-sm font-medium text-[#1E1C1A]">{prod.name}</p>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#6B635B]">${prod.approxPriceUsd}</span>
                      </div>
                      <p className="text-xs text-[#56504A]">{prod.keyHighlights}</p>
                      <button
                        type="button"
                        onClick={() => handleAnalyzeText(`${prod.brand} ${prod.name}`, prod.ingredients.join(', '), true)}
                        className="text-xs font-medium text-[#1E1C1A] underline cursor-pointer"
                      >
                        Inspect Full INCI &amp; Profile Fit →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'label_image' && (
              <div className="bg-white border border-[#D8CFC2] p-6 space-y-4">
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Upload Product Ingredient Label</h2>
                <p className="text-xs text-[#56504A] leading-relaxed">
                  Upload a crisp, well-lit photograph of the back ingredient panel. SKINVERSE reads only visibly printed INCI text and never guesses unreadable lines.
                </p>
                <input
                  ref={labelInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLabelImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => labelInputRef.current?.click()}
                  className="w-full py-10 border border-dashed border-[#C8BCAE] bg-[#FAF7F2] flex flex-col items-center justify-center gap-2 hover:bg-[#F3EDE3] cursor-pointer"
                >
                  <Upload className="w-5 h-5 text-[#4A6150]" />
                  <span className="text-xs font-medium text-[#1E1C1A]">
                    {loading ? 'Reading Product Label...' : 'Select Label Image (JPEG / PNG / WebP)'}
                  </span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 bg-[#FDF3F2] border border-[#DFB9B5] text-xs text-[#8C3B32] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Right: Structured Formulation Breakdown */}
          <div className="lg:col-span-7">
            {activeResult ? (
              <div className="bg-white border border-[#D8CFC2] p-6 sm:p-8 space-y-5">
                <div className="border-b border-[#E6DED2] pb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
                      {activeResult.source === 'ai_cosmetologist'
                        ? 'AI Cosmetic Chemist Analysis'
                        : 'Verified Local INCI Parser'}
                    </p>
                    <h2 className="text-3xl font-medium text-[#1E1C1A] mt-1">{activeResult.detectedProductName}</h2>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#6B635B]">
                    {activeResult.extractedIngredients.length} INCI tokens parsed
                  </span>
                </div>

                <div className="p-4 bg-[#FAF7F2] border border-[#E6DED2] text-sm text-[#1E1C1A]">
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#4A6150] mb-1">
                    Suitability For Your {profile.skinType} Skin Profile
                  </p>
                  <p className="leading-relaxed">{activeResult.suitabilityConsiderations}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <h3 className="uppercase tracking-wider font-semibold text-[#1E1C1A] mb-1.5 flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-[#4A6150]" />
                      <span>Key Actives Identified</span>
                    </h3>
                    <ul className="space-y-1 text-[#56504A] list-disc list-inside">
                      {activeResult.keyActives.map((k) => (
                        <li key={k}>{k}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="uppercase tracking-wider font-semibold text-[#1E1C1A] mb-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4A6150]" />
                      <span>Potential Benefits</span>
                    </h3>
                    <ul className="space-y-1 text-[#56504A] list-disc list-inside">
                      {activeResult.potentialBenefits.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="uppercase tracking-wider font-semibold text-[#8A5A19] mb-1.5">Potential Irritants</h3>
                    {activeResult.potentialIrritants.length > 0 ? (
                      <ul className="space-y-1 text-[#8A5A19] list-disc list-inside">
                        {activeResult.potentialIrritants.map((i) => (
                          <li key={i}>{i}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[#4A6150]">No high-strength irritants flagged in submitted list.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="uppercase tracking-wider font-semibold text-[#8C3B32] mb-1.5">Fragrance &amp; Allergens</h3>
                    {activeResult.fragranceAndAllergens.length > 0 ? (
                      <ul className="space-y-1 text-[#8C3B32] list-disc list-inside">
                        {activeResult.fragranceAndAllergens.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[#4A6150]">No common fragrance allergens detected.</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#EFE9DF] pt-4 space-y-2 text-xs text-[#56504A]">
                  <p>
                    <strong className="text-[#1E1C1A]">Usage Precautions:</strong> {activeResult.usagePrecautions}
                  </p>
                  <p className="text-[11px] text-[#8A8178]">{activeResult.confidenceNote}</p>
                </div>

                {activeResult.extractedIngredients.length > 0 && (
                  <details className="border-t border-[#EFE9DF] pt-3 text-xs">
                    <summary className="cursor-pointer font-medium text-[#1E1C1A]">
                      View Exact Verified Ingredients ({activeResult.extractedIngredients.length})
                    </summary>
                    <p className="mt-2 font-mono-tabular text-[11px] text-[#56504A] leading-relaxed">
                      {activeResult.extractedIngredients.join(', ')}
                    </p>
                  </details>
                )}
              </div>
            ) : (
              <div className="bg-[#FAF7F2] border border-[#E6DED2] p-12 text-center space-y-3">
                <Columns2 className="w-6 h-6 text-[#4A6150] mx-auto" />
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Ready to Decode Any Formulation</h2>
                <p className="text-xs text-[#6B635B] max-w-md mx-auto">
                  Paste an INCI ingredient list, pick a curated pharmacy reference product, or upload a label photo to inspect actives, irritants, fragrance flags, and suitability for your profile.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

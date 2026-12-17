import React, { useMemo, useRef, useState } from 'react';
import { Camera, Info, Plus, Trash2, TrendingUp } from 'lucide-react';
import type { JournalEntry } from '../types/skinverse';
import { compressImageToDataUrl } from '../utils/skinverseStore';

interface ProgressTrackerProps {
  entries: JournalEntry[];
  onSaveEntries: (next: JournalEntry[]) => void;
}

export const ProgressTrackerView: React.FC<ProgressTrackerProps> = ({ entries, onSaveEntries }) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(todayStr);
  const [acneScore, setAcneScore] = useState(3);
  const [pigmentationScore, setPigmentationScore] = useState(4);
  const [hydrationScore, setHydrationScore] = useState(7);
  const [amDone, setAmDone] = useState(true);
  const [pmDone, setPmDone] = useState(true);
  const [reactions, setReactions] = useState('');
  const [notes, setNotes] = useState('');
  const [weeklyPhoto, setWeeklyPhoto] = useState<string | undefined>(undefined);
  const [lightingNote, setLightingNote] = useState('Indirect morning window light, bare dry skin');

  const photoEntries = useMemo(() => entries.filter((e) => Boolean(e.weeklyPhotoDataUrl)), [entries]);
  const [beforeId, setBeforeId] = useState<string>('');
  const [afterId, setAfterId] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressed = await compressImageToDataUrl(file, 640, 0.72);
    setWeeklyPhoto(compressed.dataUrl);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: JournalEntry = {
      id: `log_${Date.now()}`,
      date,
      acneScore,
      pigmentationScore,
      hydrationScore,
      routineCompletedMorning: amDone,
      routineCompletedNight: pmDone,
      reactionsOrIrritation: reactions.trim(),
      notes: notes.trim(),
      weeklyPhotoDataUrl: weeklyPhoto,
      lightingNote: weeklyPhoto ? lightingNote : undefined,
    };
    const withoutSameDate = entries.filter((item) => item.date !== date);
    onSaveEntries([...withoutSameDate, newEntry]);
    setReactions('');
    setNotes('');
    setWeeklyPhoto(undefined);
  };

  const deleteEntry = (id: string) => {
    onSaveEntries(entries.filter((e) => e.id !== id));
  };

  const beforeEntry =
    photoEntries.find((e) => e.id === beforeId) ?? photoEntries[0];
  const afterEntry =
    photoEntries.find((e) => e.id === afterId) ?? photoEntries[photoEntries.length - 1];

  // Real SVG polyline chart built strictly from user-entered records
  const chartPoints = useMemo(() => {
    if (entries.length < 2) return null;
    const width = 560;
    const height = 160;
    const padX = 20;
    const padY = 16;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;
    const stepX = innerW / (entries.length - 1);

    const makePath = (extractor: (e: JournalEntry) => number) =>
      entries
        .map((entry, i) => {
          const x = padX + i * stepX;
          const val = Math.min(10, Math.max(1, extractor(entry)));
          const y = padY + innerH - ((val - 1) / 9) * innerH;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return {
      width,
      height,
      hydration: makePath((e) => e.hydrationScore),
      acne: makePath((e) => e.acneScore),
      pigment: makePath((e) => e.pigmentationScore),
    };
  }, [entries]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6">
        <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Longitudinal Skin Journal</p>
        <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">Skin Progress Tracker &amp; Visual Log</h1>
        <p className="text-sm text-[#56504A] mt-1 max-w-2xl">
          Record daily skin metrics, routine adherence, and optional weekly check-in photos. All charts reflect strictly your actual saved journal entries—zero fabricated baselines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Daily Journal Entry Form */}
        <form onSubmit={handleSaveLog} className="lg:col-span-5 bg-white border border-[#D8CFC2] p-6 space-y-4">
          <h2 className="text-2xl font-medium text-[#1E1C1A]">Log Daily Check-In</h2>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Entry Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm font-mono-tabular"
            />
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Active Breakouts (1 = clear, 10 = severe)</span>
                <span className="font-mono-tabular font-semibold">{acneScore}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={acneScore}
                onChange={(e) => setAcneScore(Number(e.target.value))}
                className="w-full accent-[#1E1C1A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Visible Pigmentation / Dark Marks (1 = even, 10 = prominent)</span>
                <span className="font-mono-tabular font-semibold">{pigmentationScore}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={pigmentationScore}
                onChange={(e) => setPigmentationScore(Number(e.target.value))}
                className="w-full accent-[#8A6B3F]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Hydration &amp; Barrier Comfort (1 = tight/dry, 10 = calm/plump)</span>
                <span className="font-mono-tabular font-semibold">{hydrationScore}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={hydrationScore}
                onChange={(e) => setHydrationScore(Number(e.target.value))}
                className="w-full accent-[#4A6150]"
              />
            </div>
          </div>

          <div className="flex gap-5 pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={amDone} onChange={(e) => setAmDone(e.target.checked)} className="accent-[#4A6150]" />
              <span>Morning Routine Done</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={pmDone} onChange={(e) => setPmDone(e.target.checked)} className="accent-[#4A6150]" />
              <span>Night Routine Done</span>
            </label>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Reactions or Irritation (if any)</label>
            <input
              type="text"
              value={reactions}
              onChange={(e) => setReactions(e.target.value)}
              placeholder="e.g., Slight cheek tingling after exfoliant"
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Skin &amp; Lifestyle Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sleep, stress, new product test, menstrual cycle, weather..."
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
            />
          </div>

          <div className="p-3 bg-[#FAF7F2] border border-[#E6DED2] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1E1C1A]">Optional Weekly Progress Photo</span>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs text-[#4A6150] font-medium hover:underline cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{weeklyPhoto ? 'Replace Photo' : 'Attach Photo'}</span>
              </button>
            </div>
            {weeklyPhoto && (
              <div className="space-y-2">
                <img src={weeklyPhoto} alt="Weekly progress check-in" className="w-full h-36 object-cover border border-[#D8CFC2]" />
                <input
                  type="text"
                  value={lightingNote}
                  onChange={(e) => setLightingNote(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFC2] text-[11px]"
                  placeholder="Standardized lighting conditions..."
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider hover:bg-[#34302C] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save Journal Entry</span>
          </button>
        </form>

        {/* Charts, Before/After & History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Trend Chart */}
          <div className="bg-white border border-[#D8CFC2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#4A6150]" />
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Logged Skin Metric Trends</h2>
              </div>
              <span className="font-mono-tabular text-xs text-[#6B635B]">{entries.length} entries saved</span>
            </div>

            {chartPoints ? (
              <div className="space-y-3">
                <svg viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`} className="w-full h-44 bg-[#FAF7F2] border border-[#EFE9DF]">
                  <polyline fill="none" stroke="#4A6150" strokeWidth="2.5" points={chartPoints.hydration} />
                  <polyline fill="none" stroke="#1E1C1A" strokeWidth="2" points={chartPoints.acne} />
                  <polyline fill="none" stroke="#C8A97E" strokeWidth="2" strokeDasharray="4 3" points={chartPoints.pigment} />
                </svg>
                <div className="flex flex-wrap gap-5 text-xs text-[#56504A]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#4A6150] inline-block" /> Hydration Comfort (higher = calmer)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#1E1C1A] inline-block" /> Breakouts (lower = clearer)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#C8A97E] inline-block" /> Pigmentation (lower = more even)
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6B635B] py-6">
                Log at least 2 dated entries to render your personal trend lines. We never display synthetic placeholder graphs.
              </p>
            )}
          </div>

          {/* Before & After Comparison */}
          <div className="bg-[#F3EDE3] border border-[#E4DDD1] p-6 space-y-4">
            <div>
              <h2 className="text-2xl font-medium text-[#1E1C1A]">Before &amp; After Photo Comparison</h2>
              <p className="text-xs text-[#56504A] flex items-start gap-1.5 mt-1">
                <Info className="w-3.5 h-3.5 text-[#4A6150] shrink-0 mt-0.5" />
                <span>
                  Lighting caveat: Differences in window brightness, warmth, distance, or camera white-balance can exaggerate or hide redness and dark spots. Compare photos taken in matching indirect daylight.
                </span>
              </p>
            </div>

            {photoEntries.length >= 2 && beforeEntry && afterEntry ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#6B635B] mb-1">Earlier Photo</label>
                    <select
                      value={beforeEntry.id}
                      onChange={(e) => setBeforeId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFC2] text-xs font-mono-tabular"
                    >
                      {photoEntries.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.date}
                        </option>
                      ))}
                    </select>
                    <img
                      src={beforeEntry.weeklyPhotoDataUrl}
                      alt={`Before skin check-in ${beforeEntry.date}`}
                      className="w-full h-48 object-cover border border-[#D8CFC2] mt-2"
                    />
                    <p className="text-[11px] text-[#6B635B] mt-1">{beforeEntry.lightingNote || beforeEntry.date}</p>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#6B635B] mb-1">Later Photo</label>
                    <select
                      value={afterEntry.id}
                      onChange={(e) => setAfterId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFC2] text-xs font-mono-tabular"
                    >
                      {photoEntries.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.date}
                        </option>
                      ))}
                    </select>
                    <img
                      src={afterEntry.weeklyPhotoDataUrl}
                      alt={`After skin check-in ${afterEntry.date}`}
                      className="w-full h-48 object-cover border border-[#D8CFC2] mt-2"
                    />
                    <p className="text-[11px] text-[#6B635B] mt-1">{afterEntry.lightingNote || afterEntry.date}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#6B635B]">
                Attach weekly photos across at least 2 journal dates to unlock side-by-side comparison.
              </p>
            )}
          </div>

          {/* Saved Entries Log */}
          <div className="bg-white border border-[#D8CFC2]">
            <div className="px-4 py-3 bg-[#FAF7F2] border-b border-[#E6DED2] text-xs uppercase tracking-wider font-semibold text-[#1E1C1A]">
              Saved Journal Entries
            </div>
            {entries.length === 0 ? (
              <p className="p-6 text-xs text-[#6B635B]">No skin journal entries logged yet.</p>
            ) : (
              <div className="divide-y divide-[#EFE9DF]">
                {[...entries].reverse().map((entry) => (
                  <div key={entry.id} className="p-4 flex items-start justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[#1E1C1A]">
                        <strong>{entry.date}</strong>
                        <span>Breakouts: {entry.acneScore}/10</span>
                        <span>Pigment: {entry.pigmentationScore}/10</span>
                        <span>Hydration: {entry.hydrationScore}/10</span>
                        <span className="text-[#4A6150]">
                          AM {entry.routineCompletedMorning ? '✓' : '–'} · PM {entry.routineCompletedNight ? '✓' : '–'}
                        </span>
                      </div>
                      {entry.reactionsOrIrritation && (
                        <p className="text-[#8C3B32]">Reaction: {entry.reactionsOrIrritation}</p>
                      )}
                      {entry.notes && <p className="text-[#56504A]">{entry.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEntry(entry.id)}
                      className="text-[#8C3B32] hover:opacity-75 cursor-pointer shrink-0"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

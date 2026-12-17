import React, { useState } from 'react';
import { Check, Moon, Plus, RefreshCw, ShieldAlert, Sun, Trash2 } from 'lucide-react';
import type { RoutinePlan, RoutineStep, SkinAnalysisReport, SkinProfile } from '../types/skinverse';
import { buildPersonalizedRoutine } from '../utils/skinverseStore';

interface RoutineProps {
  profile: SkinProfile;
  latestReport: SkinAnalysisReport | null;
  routine: RoutinePlan;
  completedTodayMorning: boolean;
  completedTodayNight: boolean;
  onSaveRoutine: (plan: RoutinePlan) => void;
  onToggleCompletion: (period: 'morning' | 'night') => void;
}

export const RoutineBuilderView: React.FC<RoutineProps> = ({
  profile,
  latestReport,
  routine,
  completedTodayMorning,
  completedTodayNight,
  onSaveRoutine,
  onToggleCompletion,
}) => {
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');
  const [addingPeriod, setAddingPeriod] = useState<'morning' | 'night' | null>(null);
  const [newStepType, setNewStepType] = useState('');
  const [newStepProduct, setNewStepProduct] = useState('');

  const handleRegenerate = () => {
    const fresh = buildPersonalizedRoutine(profile, latestReport);
    onSaveRoutine(fresh);
  };

  const saveProductLabel = (period: 'morning' | 'night', stepId: string) => {
    const updatedList = routine[period].map((s) =>
      s.id === stepId ? { ...s, customProductName: customInput.trim() || undefined } : s
    );
    onSaveRoutine({ ...routine, [period]: updatedList });
    setEditingStepId(null);
    setCustomInput('');
  };

  const removeCustomStep = (period: 'morning' | 'night', stepId: string) => {
    if (routine[period].length <= 3) return;
    onSaveRoutine({
      ...routine,
      [period]: routine[period].filter((s) => s.id !== stepId),
    });
  };

  const addCustomStep = (period: 'morning' | 'night') => {
    if (!newStepType.trim()) return;
    const newStep: RoutineStep = {
      id: `custom_${Date.now()}`,
      slot: `${period === 'morning' ? 'Morning' : 'Night'} Custom Step`,
      productType: newStepType.trim(),
      recommendedActives: ['Custom user addition'],
      whyChosen: 'Added by user to personalize their routine schedule.',
      howToApply: 'Apply in thin layer according to product directions; monitor for any stinging when layered.',
      frequency: 'As tolerated',
      whatToAvoid: 'Avoid combining strong exfoliants or retinoids in the same routine.',
      expectedTimeline: 'Evaluate skin comfort after 2 weeks.',
      customProductName: newStepProduct.trim() || undefined,
    };
    onSaveRoutine({
      ...routine,
      [period]: [...routine[period], newStep],
    });
    setAddingPeriod(null);
    setNewStepType('');
    setNewStepProduct('');
  };

  const renderPeriod = (period: 'morning' | 'night', steps: RoutineStep[], completed: boolean) => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DED2] pb-3">
        <div className="flex items-center gap-2.5">
          {period === 'morning' ? (
            <Sun className="w-5 h-5 text-[#8A6B3F]" />
          ) : (
            <Moon className="w-5 h-5 text-[#4A6150]" />
          )}
          <h2 className="text-2xl font-medium text-[#1E1C1A]">
            {period === 'morning' ? 'Morning Protection Routine' : 'Night Recovery & Treatment Routine'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onToggleCompletion(period)}
          className={`inline-flex items-center gap-2 px-4 py-2 border text-xs font-medium transition-colors cursor-pointer ${
            completed
              ? 'bg-[#4A6150] text-white border-[#4A6150]'
              : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{completed ? `Completed Today (${period === 'morning' ? 'AM' : 'PM'})` : `Mark ${period === 'morning' ? 'AM' : 'PM'} Complete`}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => {
          const isEditing = editingStepId === step.id;
          return (
            <div key={step.id} className="bg-white border border-[#D8CFC2] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#4A6150] font-semibold">
                      {step.slot} · {step.frequency}
                    </p>
                    <h3 className="text-xl font-medium text-[#1E1C1A] mt-0.5">{step.productType}</h3>
                    {step.customProductName && (
                      <p className="text-xs font-medium text-[#8A6B3F] mt-1">Using: {step.customProductName}</p>
                    )}
                  </div>
                  {step.id.startsWith('custom_') && (
                    <button
                      type="button"
                      onClick={() => removeCustomStep(period, step.id)}
                      className="text-[#8C3B32] hover:opacity-80 cursor-pointer"
                      title="Remove custom step"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#56504A]">
                  <strong className="text-[#1E1C1A]">Key Actives:</strong> {step.recommendedActives.join(' · ')}
                </p>

                <div className="space-y-2 text-xs text-[#56504A] border-t border-[#EFE9DF] pt-3">
                  <p>
                    <strong className="text-[#1E1C1A]">Why chosen:</strong> {step.whyChosen}
                  </p>
                  <p>
                    <strong className="text-[#1E1C1A]">How to apply:</strong> {step.howToApply}
                  </p>
                  <p>
                    <strong className="text-[#8C3B32]">What to avoid:</strong> {step.whatToAvoid}
                  </p>
                  <p>
                    <strong className="text-[#4A6150]">Expected timeline:</strong> {step.expectedTimeline}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EFE9DF]">
                {isEditing ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Enter your chosen product name..."
                      className="flex-1 px-2.5 py-1.5 border border-[#D8CFC2] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => saveProductLabel(period, step.id)}
                      className="px-3 py-1.5 bg-[#1E1C1A] text-white text-xs cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStepId(step.id);
                      setCustomInput(step.customProductName || '');
                    }}
                    className="text-xs font-medium text-[#4A6150] hover:underline cursor-pointer"
                  >
                    {step.customProductName ? 'Edit Assigned Product' : '+ Assign Your Product Name'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {addingPeriod === period ? (
        <div className="p-4 bg-[#F3EDE3] border border-[#D8CFC2] flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Step Role (e.g., Hydrating Essence)</label>
            <input
              type="text"
              value={newStepType}
              onChange={(e) => setNewStepType(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#D8CFC2] text-xs"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Product Name (optional)</label>
            <input
              type="text"
              value={newStepProduct}
              onChange={(e) => setNewStepProduct(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#D8CFC2] text-xs"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addCustomStep(period)}
              className="px-4 py-2 bg-[#1E1C1A] text-white text-xs cursor-pointer"
            >
              Add Step
            </button>
            <button
              type="button"
              onClick={() => setAddingPeriod(null)}
              className="px-3 py-2 border border-[#D8CFC2] bg-white text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddingPeriod(period)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E1C1A] hover:underline cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom {period === 'morning' ? 'Morning' : 'Night'} Step</span>
        </button>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Personalized Skincare Routine Builder</p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">Daily AM &amp; PM Regimen</h1>
          <p className="text-sm text-[#56504A] mt-1 max-w-2xl">
            Calibrated for <strong className="capitalize">{profile.skinType}</strong> skin ({profile.sensitivity} sensitivity). Designed to support consistency without overwhelming your barrier with conflicting actives.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRegenerate}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#D8CFC2] bg-white text-xs font-medium uppercase tracking-wider hover:bg-[#F3EDE3] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Rebuild From Current Profile &amp; Scan</span>
        </button>
      </div>

      <div className="p-4 bg-[#F3EDE3] border border-[#E4DDD1] flex items-start gap-2.5 text-xs text-[#56504A]">
        <ShieldAlert className="w-4 h-4 text-[#4A6150] shrink-0 mt-0.5" />
        <span>{routine.activeConflictNote}</span>
      </div>

      {renderPeriod('morning', routine.morning, completedTodayMorning)}
      {renderPeriod('night', routine.night, completedTodayNight)}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Eye,
  HeartHandshake,
  Info,
  MessageCircle,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import scanCalibrationImg from '../assets/images/skinverse_scan_calibration_1797227475726.jpg';
import type {
  FacialObservation,
  FacialView,
  ScanQuestionnaire,
  SkinAnalysisReport,
  SkinProfile,
  SkinScanImage,
  SkinversePage,
} from '../types/skinverse';
import {
  ALL_SKIN_CONCERNS,
  buildFriendlySkinGuidance,
  buildQuestionnaireEstimateReport,
  compressImageToDataUrl,
} from '../utils/skinverseStore';

interface ScannerProps {
  profile: SkinProfile;
  aiConfigured: boolean | null;
  onReportGenerated: (report: SkinAnalysisReport) => void;
}

const VIEW_LABELS: Array<{ view: FacialView; title: string; guide: string }> = [
  { view: 'front', title: 'Front View', guide: 'Neutral expression, even indirect daylight facing a window' },
  { view: 'left', title: 'Left Cheek Profile', guide: 'Turn head 45° right to show left cheek, temple & jawline' },
  { view: 'right', title: 'Right Cheek Profile', guide: 'Turn head 45° left to show right cheek, temple & jawline' },
];

const QUICK_SYMPTOM_PRESETS = [
  'Red flushing cheeks that sting with cleansers',
  'Painful deep bumps along my jawline and chin',
  'Itchy ring-shaped scaly patch with raised border',
  'Tight, burning, peeling skin after using acids or retinol',
  'Flaky greasy redness around nose creases and eyebrows',
  'Flat dark brown patches across cheeks and upper lip',
];

export const SkinScannerView: React.FC<ScannerProps> = ({ profile, aiConfigured, onReportGenerated }) => {
  const [scanMode, setScanMode] = useState<'with_photo' | 'skip_scan'>('with_photo');
  const [activeView, setActiveView] = useState<FacialView>('front');
  const [photos, setPhotos] = useState<Partial<Record<FacialView, SkinScanImage>>>({});
  const [consentGiven, setConsentGiven] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [questionnaire, setQuestionnaire] = useState<ScanQuestionnaire>({
    primaryConcerns: profile.concerns.slice(0, 4),
    affectedArea: 'Cheeks & nose',
    durationAndSpread: 'Weeks — gradually developing',
    symptomDescription: '',
    breakoutFrequency: profile.concerns.includes('Acne and blemishes') ? 'occasional' : 'none',
    tightnessOrFlaking: profile.skinType === 'dry' ? 'moderate' : 'mild',
    middayShine: profile.skinType === 'oily' ? 'all_over' : profile.skinType === 'combination' ? 't_zone_only' : 'matte',
    stingingWithProducts: profile.sensitivity === 'high' || profile.sensitivity === 'reactive',
    sunscreenConsistency: profile.sunExposure === 'minimal' ? 'sometimes' : 'daily',
    recentIrritationOrNewActives: '',
    sleepAndStressNote: '',
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera capture is unavailable in this browser. You can upload a photo or skip the photo scan.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError('Camera permission was declined or unavailable. You may upload photos or skip the photo scan.');
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const compressed = await compressImageToDataUrl(blob, 760, 0.76);
        setPhotos((prev) => ({
          ...prev,
          [activeView]: {
            id: `${activeView}_${Date.now()}`,
            view: activeView,
            mimeType: compressed.mimeType,
            dataBase64: compressed.dataUrl,
            capturedAt: new Date().toISOString(),
          },
        }));
        stopCamera();
      },
      'image/jpeg',
      0.85
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 760, 0.76);
      setPhotos((prev) => ({
        ...prev,
        [activeView]: {
          id: `${activeView}_${Date.now()}`,
          view: activeView,
          mimeType: compressed.mimeType,
          dataBase64: compressed.dataUrl,
          capturedAt: new Date().toISOString(),
        },
      }));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process selected image.');
    }
  };

  const toggleQuestionnaireConcern = (concern: string) => {
    setQuestionnaire((prev) => ({
      ...prev,
      primaryConcerns: prev.primaryConcerns.includes(concern)
        ? prev.primaryConcerns.filter((c) => c !== concern)
        : [...prev.primaryConcerns, concern],
    }));
  };

  const uploadedPhotosList =
    scanMode === 'skip_scan'
      ? []
      : Object.values(photos).filter((p): p is SkinScanImage => Boolean(p));

  const runAiAssessment = async () => {
    setErrorMsg(null);
    const hasPhotos = uploadedPhotosList.length > 0;

    if (hasPhotos && !consentGiven) {
      setErrorMsg('Please confirm the explicit photo-processing consent checkbox before submitting facial photographs (or switch to Skip Photo Scan).');
      return;
    }

    const hasSymptomText = Boolean(questionnaire.symptomDescription?.trim());
    if (!hasPhotos && !hasSymptomText && questionnaire.primaryConcerns.length === 0) {
      setErrorMsg('Please describe what is happening on your skin or select at least one primary concern.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/analyze-skin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentGiven: hasPhotos ? true : false,
          images: uploadedPhotosList.map((p) => ({
            view: p.view,
            mimeType: p.mimeType,
            dataBase64: p.dataBase64,
          })),
          questionnaire,
          profile,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        if (payload?.code === 'AI_NOT_CONFIGURED') {
          setErrorMsg(
            'Live Gemini AI service is not configured yet in Secrets. Click "Identify Problem Locally (No AI Key Needed)" right below to get a transparent symptom & differential breakdown.'
          );
          return;
        }
        setErrorMsg(payload?.error || 'Could not complete skin analysis.');
        return;
      }

      const report: SkinAnalysisReport = {
        id: `rep_${Date.now()}`,
        source: payload.source === 'ai_symptom_assessment' || !hasPhotos ? 'ai_symptom_assessment' : 'ai_vision',
        analyzedAt: payload.analyzedAt || new Date().toISOString(),
        summary: payload.summary || 'Skin assessment completed.',
        friendlyNote: payload.friendlyNote || undefined,
        primaryConclusion: payload.primaryConclusion || undefined,
        likelyProblems: Array.isArray(payload.likelyProblems) ? payload.likelyProblems : undefined,
        followUpQuestions: Array.isArray(payload.followUpQuestions) ? payload.followUpQuestions : undefined,
        perspectivesAndOptions: Array.isArray(payload.perspectivesAndOptions) ? payload.perspectivesAndOptions : undefined,
        realProductSuggestions: Array.isArray(payload.realProductSuggestions) ? payload.realProductSuggestions : undefined,
        masksAndTreatments: Array.isArray(payload.masksAndTreatments) ? payload.masksAndTreatments : undefined,
        womenTransformationRoadmap: Array.isArray(payload.womenTransformationRoadmap) ? payload.womenTransformationRoadmap : undefined,
        lightingQualityNote:
          payload.lightingQualityNote ||
          (hasPhotos ? 'Evaluated using submitted view(s).' : 'No photo uploaded — assessed directly from symptoms & profile.'),
        redFlagsDetected: Boolean(payload.redFlagsDetected),
        redFlagGuidance:
          payload.redFlagGuidance ||
          'AI assessments cannot replace an in-person dermatologist diagnosis. Seek prompt evaluation for changing moles, blistering, or severe reactions.',
        viewsAnalyzed: uploadedPhotosList.map((p) => p.view),
        observations: Array.isArray(payload.observations) ? payload.observations : [],
        frontPreviewImage: hasPhotos ? photos.front?.dataBase64 || uploadedPhotosList[0]?.dataBase64 : undefined,
      };
      onReportGenerated(report);
    } catch {
      setErrorMsg('Network error contacting the SKINVERSE AI server. You can use the local Symptom Assessment button below.');
    } finally {
      setSubmitting(false);
    }
  };

  const runLocalSymptomAssessment = () => {
    setErrorMsg(null);
    const hasSymptomText = Boolean(questionnaire.symptomDescription?.trim());
    if (uploadedPhotosList.length === 0 && !hasSymptomText && questionnaire.primaryConcerns.length === 0) {
      setErrorMsg('Please describe your skin symptoms or choose at least one concern first.');
      return;
    }
    const views = uploadedPhotosList.map((p) => p.view);
    const report = buildQuestionnaireEstimateReport(
      profile,
      questionnaire,
      views,
      uploadedPhotosList.length > 0 ? photos.front?.dataBase64 || uploadedPhotosList[0]?.dataBase64 : undefined
    );
    onReportGenerated(report);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
            AI Skin Problem Identifier · Photo Scan Optional
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">
            Identify What’s Happening With Your Skin
          </h1>
          <p className="text-sm text-[#56504A] mt-1 max-w-2xl">
            Upload optional photographs for visual inspection, or skip the camera scan completely and describe your exact symptoms to receive a differential breakdown of the most likely skin problem.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setScanMode('with_photo');
              setErrorMsg(null);
            }}
            className={`px-4 py-2 border text-xs font-medium cursor-pointer transition-colors ${
              scanMode === 'with_photo'
                ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]'
                : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
            }`}
          >
            Photo Scan + Symptoms (Optional)
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setScanMode('skip_scan');
              setErrorMsg(null);
            }}
            className={`px-4 py-2 border text-xs font-medium cursor-pointer transition-colors ${
              scanMode === 'skip_scan'
                ? 'bg-[#4A6150] text-white border-[#4A6150]'
                : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
            }`}
          >
            Skip Photo Scan — Describe Problem
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Optional Photo Scan OR Scan-Skipped Summary Panel */}
        <div className="lg:col-span-5 space-y-5">
          {scanMode === 'skip_scan' ? (
            <div className="bg-[#F3EDE3] border border-[#E4DDD1] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#4A6150]">
                <ClipboardList className="w-5 h-5" />
                <span className="text-xs uppercase tracking-wider font-semibold">Scan-Free Problem Identification</span>
              </div>
              <h2 className="text-2xl font-medium text-[#1E1C1A]">No camera or photo needed</h2>
              <p className="text-xs text-[#56504A] leading-relaxed">
                You are in scan-optional symptom mode. Tell us where the issue appears, how long it has been present, and what it looks or feels like—SKINVERSE will identify the most likely skin problem, explain why it matches, list triggers, and highlight any dermatologist warning signs.
              </p>
              <div className="p-4 bg-[#FAF7F2] border border-[#DFD7C8] space-y-2 text-xs text-[#56504A]">
                <p className="font-semibold text-[#1E1C1A]">Helpful clues to include:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Texture: flat spots, blackheads, deep painful cysts, scaly rings, or greasy flakes</li>
                  <li>Sensations: itching, stinging after moisturizer, burning heat, or no sensation</li>
                  <li>Location &amp; recent triggers: jawline, nose creases, eyelids, new skincare, sun</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setScanMode('with_photo')}
                className="text-xs font-medium text-[#4A6150] hover:underline cursor-pointer"
              >
                Want to attach a photo after all? Switch to Photo Scan →
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {VIEW_LABELS.map((item) => {
                  const hasPhoto = Boolean(photos[item.view]);
                  const isSelected = activeView === item.view;
                  return (
                    <button
                      key={item.view}
                      type="button"
                      onClick={() => setActiveView(item.view)}
                      className={`p-3 border text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#1E1C1A]' : 'bg-white border-[#D8CFC2] hover:bg-[#F3EDE3]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>{item.title}</span>
                        {hasPhoto && <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-[#C8A97E]' : 'text-[#4A6150]'}`} />}
                      </div>
                      <p className={`text-[11px] mt-1 ${isSelected ? 'text-[#D8CFC2]' : 'text-[#6B635B]'}`}>
                        {hasPhoto ? 'Photo ready' : 'Optional'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#F3EDE3] border border-[#E4DDD1] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-medium text-[#1E1C1A]">
                      {VIEW_LABELS.find((v) => v.view === activeView)?.title}
                    </h2>
                    <p className="text-xs text-[#6B635B]">{VIEW_LABELS.find((v) => v.view === activeView)?.guide}</p>
                  </div>
                  {photos[activeView] && (
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => {
                          const next = { ...prev };
                          delete next[activeView];
                          return next;
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs text-[#8C3B32] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Photo</span>
                    </button>
                  )}
                </div>

                {cameraOpen ? (
                  <div className="space-y-3">
                    <div className="relative bg-black overflow-hidden border border-[#D8CFC2]">
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-64 object-cover" />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={captureFromCamera}
                        className="flex-1 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium cursor-pointer"
                      >
                        Capture {activeView.toUpperCase()} Frame
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2.5 border border-[#D8CFC2] bg-white text-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : photos[activeView] ? (
                  <div className="relative">
                    <img
                      src={photos[activeView]?.dataBase64}
                      alt={`Uploaded ${activeView} facial view`}
                      className="w-full h-64 object-cover border border-[#D8CFC2]"
                    />
                  </div>
                ) : (
                  <div className="h-56 border border-dashed border-[#C8BCAE] bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center space-y-2">
                    <p className="text-sm font-medium text-[#1E1C1A]">Photo upload is optional</p>
                    <p className="text-xs text-[#6B635B] max-w-xs">
                      Attach a clear natural-light photo for visual review, or leave blank and describe your symptoms on the right.
                    </p>
                  </div>
                )}

                {cameraError && <p className="text-xs text-[#8C3B32]">{cameraError}</p>}

                <div className="flex flex-wrap gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#D8CFC2] text-xs font-medium hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#D8CFC2] text-xs font-medium hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Use Camera</span>
                  </button>
                  {uploadedPhotosList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setPhotos({})}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#8C3B32] hover:underline cursor-pointer ml-auto"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Delete All</span>
                    </button>
                  )}
                </div>
              </div>

              {uploadedPhotosList.length > 0 && (
                <label className="flex items-start gap-3 p-4 bg-white border border-[#D8CFC2] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentGiven}
                    onChange={(e) => setConsentGiven(e.target.checked)}
                    className="mt-1 accent-[#4A6150]"
                  />
                  <span className="text-xs text-[#56504A] leading-relaxed">
                    <strong className="text-[#1E1C1A]">Explicit Photo Processing Consent:</strong> I understand my image(s) are processed solely for educational skincare guidance, cannot diagnose skin disease, and can be deleted anytime.
                  </span>
                </label>
              )}
            </>
          )}
        </div>

        {/* Right: Exact Skin Problem Description + Questionnaire */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#E6DED2] p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-2xl font-medium text-[#1E1C1A]">Describe Your Skin Problem &amp; Clues</h2>
                <p className="text-xs text-[#6B635B] mt-0.5">
                  Works with or without a photo to narrow down the exact likely pattern.
                </p>
              </div>
              <span className="font-mono-tabular text-[11px] text-[#6B635B]">
                {aiConfigured ? 'AI Engine Ready' : 'Local Engine Ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Affected Area</label>
                <select
                  value={questionnaire.affectedArea}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, affectedArea: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="Cheeks & nose">Cheeks &amp; nose</option>
                  <option value="Forehead & hairline">Forehead &amp; hairline</option>
                  <option value="Jawline & chin">Jawline &amp; chin</option>
                  <option value="Around eyes or mouth">Around eyes or mouth</option>
                  <option value="Face overall">Face overall</option>
                  <option value="Scalp">Scalp</option>
                  <option value="Body, folds, or limbs">Body, folds, or limbs</option>
                  <option value="Fingernails or toenails">Fingernails or toenails</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Duration &amp; Onset</label>
                <select
                  value={questionnaire.durationAndSpread}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, durationAndSpread: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="Days — sudden new reaction">Days — sudden new reaction</option>
                  <option value="Weeks — gradually developing">Weeks — gradually developing</option>
                  <option value="Months+ — recurring pattern">Months+ — recurring pattern</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs uppercase tracking-wider text-[#6B635B]">
                What does it look and feel like? (Exact Problem Description)
              </label>
              <textarea
                rows={3}
                value={questionnaire.symptomDescription}
                onChange={(e) => setQuestionnaire({ ...questionnaire, symptomDescription: e.target.value })}
                placeholder="Example: My cheeks flush red and sting whenever I wash my face, or I have deep tender bumps along my jawline before my period, or an itchy circular scaly patch..."
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_SYMPTOM_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuestionnaire((prev) => ({ ...prev, symptomDescription: preset }))}
                    className="px-2.5 py-1 border border-[#DFD7C8] bg-[#FAF7F2] text-[11px] text-[#56504A] hover:border-[#4A6150] hover:text-[#1E1C1A] cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-2">Primary Visible Concerns</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SKIN_CONCERNS.map((c) => {
                  const active = questionnaire.primaryConcerns.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleQuestionnaireConcern(c)}
                      className={`px-2.5 py-1.5 border text-xs cursor-pointer transition-colors ${
                        active ? 'bg-[#4A6150] text-white border-[#4A6150]' : 'bg-[#FAF7F2] text-[#1E1C1A] border-[#D8CFC2]'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Breakout Frequency</label>
                <select
                  value={questionnaire.breakoutFrequency}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, breakoutFrequency: e.target.value as ScanQuestionnaire['breakoutFrequency'] })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="none">Rare / None</option>
                  <option value="occasional">Occasional (monthly / stress)</option>
                  <option value="frequent">Frequent weekly blemishes</option>
                  <option value="persistent">Persistent inflamed breakouts</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Tightness or Flaking</label>
                <select
                  value={questionnaire.tightnessOrFlaking}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, tightnessOrFlaking: e.target.value as ScanQuestionnaire['tightnessOrFlaking'] })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="none">None</option>
                  <option value="mild">Mild after cleansing</option>
                  <option value="moderate">Moderate flaking on cheeks</option>
                  <option value="severe">Marked tightness / peeling</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Midday Shine Pattern</label>
                <select
                  value={questionnaire.middayShine}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, middayShine: e.target.value as ScanQuestionnaire['middayShine'] })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="matte">Matte / No noticeable shine</option>
                  <option value="t_zone_only">Forehead &amp; nose (T-zone) only</option>
                  <option value="all_over">All-over facial shine</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">Daily Sunscreen Habit</label>
                <select
                  value={questionnaire.sunscreenConsistency}
                  onChange={(e) => setQuestionnaire({ ...questionnaire, sunscreenConsistency: e.target.value as ScanQuestionnaire['sunscreenConsistency'] })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
                >
                  <option value="daily">Every morning</option>
                  <option value="sometimes">Outdoors / sunny days only</option>
                  <option value="rarely">Rarely</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#1E1C1A] cursor-pointer">
              <input
                type="checkbox"
                checked={questionnaire.stingingWithProducts}
                onChange={(e) => setQuestionnaire({ ...questionnaire, stingingWithProducts: e.target.checked })}
                className="accent-[#4A6150]"
              />
              <span>My skin stings or flushes when applying everyday cleansers or moisturizers</span>
            </label>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6B635B] mb-1">
                New Products, Triggers, or Warning Signs (optional)
              </label>
              <input
                type="text"
                value={questionnaire.recentIrritationOrNewActives}
                onChange={(e) => setQuestionnaire({ ...questionnaire, recentIrritationOrNewActives: e.target.value })}
                placeholder="e.g., Started retinol 2 weeks ago, switched fragrance detergent, or noticed bleeding/changing spot"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-sm"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-[#FDF3F2] border border-[#DFB9B5] text-xs text-[#8C3B32] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={runAiAssessment}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {submitting
                    ? 'Identifying Skin Problem...'
                    : uploadedPhotosList.length > 0
                      ? 'Analyze Photo + Identify Exact Skin Problem (AI)'
                      : 'Identify Exact Skin Problem Without Photo (AI)'}
                </span>
              </button>

              <button
                type="button"
                onClick={runLocalSymptomAssessment}
                className="w-full inline-flex items-center justify-center gap-2 py-3 border border-[#D8CFC2] bg-[#FAF7F2] text-[#1E1C1A] text-xs font-medium uppercase tracking-wider hover:bg-[#F3EDE3] cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Identify Problem Locally (No AI Key / Instant Estimate)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ReportProps {
  report: SkinAnalysisReport | null;
  profile: SkinProfile;
  onReportGenerated: (report: SkinAnalysisReport) => void;
  onDeleteReportImages: () => void;
  onNavigate: (page: SkinversePage) => void;
}

export const SkinAnalysisReportView: React.FC<ReportProps> = ({
  report,
  profile,
  onReportGenerated,
  onDeleteReportImages,
  onNavigate,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [qaThread, setQaThread] = useState<Array<{ q: string; a: string }>>([]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const generateInstantFriendlySample = () => {
    const sample = buildQuestionnaireEstimateReport(
      profile,
      {
        primaryConcerns: profile.concerns.length > 0 ? profile.concerns : ['Uneven skin tone', 'Visible pores'],
        affectedArea: 'Cheeks & nose',
        durationAndSpread: 'Weeks — gradually developing',
        symptomDescription: 'Occasional T-zone shine, mild post-blemish dark marks, and sensitivity if actives are layered too fast.',
        breakoutFrequency: profile.concerns.includes('Acne and blemishes') ? 'occasional' : 'none',
        tightnessOrFlaking: profile.skinType === 'dry' ? 'moderate' : 'mild',
        middayShine: profile.skinType === 'oily' ? 'all_over' : profile.skinType === 'combination' ? 't_zone_only' : 'matte',
        stingingWithProducts: profile.sensitivity === 'high' || profile.sensitivity === 'reactive',
        sunscreenConsistency: profile.sunExposure === 'minimal' ? 'sometimes' : 'daily',
        recentIrritationOrNewActives: '',
        sleepAndStressNote: '',
      },
      [],
      undefined
    );
    onReportGenerated(sample);
  };

  if (!report) {
    return (
      <div className="py-16 text-center max-w-xl mx-auto space-y-5">
        <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Friendly Skin Analysis</p>
        <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A]">Ready to Show Your Personalized Skin Output</h1>
        <p className="text-sm text-[#56504A] leading-relaxed">
          You can generate an instant friendly analysis right now based on your profile—complete with voice narration, follow-up questions, all care perspectives, real product &amp; mask picks, and a 12-week women’s transformation roadmap—or open the scanner to upload a photo or describe custom symptoms.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={generateInstantFriendlySample}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Show Friendly Skin Output Now</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="px-6 py-3 border border-[#D8CFC2] bg-white text-[#1E1C1A] text-sm font-medium hover:bg-[#F3EDE3] cursor-pointer"
          >
            Open Scanner / Describe Problem
          </button>
        </div>
      </div>
    );
  }

  const fallbackFriendly = buildFriendlySkinGuidance(profile, report.likelyProblems || []);
  const friendlyNote = report.friendlyNote || fallbackFriendly.friendlyNote;
  const followUpQuestions =
    report.followUpQuestions && report.followUpQuestions.length > 0
      ? report.followUpQuestions
      : fallbackFriendly.followUpQuestions;
  const perspectives =
    report.perspectivesAndOptions && report.perspectivesAndOptions.length > 0
      ? report.perspectivesAndOptions
      : fallbackFriendly.perspectivesAndOptions;
  const realProducts =
    report.realProductSuggestions && report.realProductSuggestions.length > 0
      ? report.realProductSuggestions
      : fallbackFriendly.realProductSuggestions;
  const masksAndTreatments =
    report.masksAndTreatments && report.masksAndTreatments.length > 0
      ? report.masksAndTreatments
      : fallbackFriendly.masksAndTreatments;
  const transformationRoadmap =
    report.womenTransformationRoadmap && report.womenTransformationRoadmap.length > 0
      ? report.womenTransformationRoadmap
      : fallbackFriendly.womenTransformationRoadmap;

  const toggleVoiceReadout = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spokenScript = [
      friendlyNote,
      report.primaryConclusion || '',
      `Suggested daily products include: ${realProducts.map((p) => `${p.brandAndName} for ${p.category}`).join(', ')}.`,
      `Weekly masks and treatments: ${masksAndTreatments.map((m) => `${m.name}, used ${m.frequency}`).join('. ')}.`,
      `Transformation plan: ${transformationRoadmap.map((r) => `${r.phase}: ${r.dailyAction}`).join(' ')}`,
    ]
      .filter(Boolean)
      .join(' ');
    const utterance = new SpeechSynthesisUtterance(spokenScript);
    utterance.rate = 0.98;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const askInlineFollowUp = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || followUpLoading) return;
    setFollowUpInput('');
    setFollowUpLoading(true);
    try {
      const res = await fetch('/api/dermatologist-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', text: clean }],
          profile,
          latestReportSummary: `${friendlyNote} ${report.primaryConclusion || ''}`,
        }),
      });
      const payload = await res.json();
      if (res.ok && payload?.reply) {
        setQaThread((prev) => [...prev, { q: clean, a: payload.reply }]);
      } else {
        setQaThread((prev) => [
          ...prev,
          {
            q: clean,
            a: `Thanks for sharing that! Based on your ${profile.skinType} skin and ${profile.sensitivity} sensitivity, keeping your barrier calm first with ${realProducts[0]?.brandAndName || 'a gentle cleanser'} and ${realProducts[2]?.brandAndName || 'ceramide moisturizer'}, plus pacing any targeted treatment like ${masksAndTreatments[0]?.name || 'a soothing recovery mask'} slowly, helps steady your progress. Open Personal AI Dermatologist chat anytime for a deeper multi-turn walkthrough.`,
          },
        ]);
      }
    } catch {
      setQaThread((prev) => [
        ...prev,
        {
          q: clean,
          a: `Thanks for sharing! Staying gentle and introducing one change at a time—while protecting daily with ${realProducts[3]?.brandAndName || 'broad-spectrum SPF'}—gives your skin space to transform calmly over 8–12 weeks.`,
        },
      ]);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const observations = report.observations.length > 0 ? report.observations : [];
  const activeObs: FacialObservation | undefined = observations[selectedIndex] ?? observations[0];

  const sourceLabel =
    report.source === 'ai_vision'
      ? 'Live Gemini AI Vision + Symptom Analysis'
      : report.source === 'ai_symptom_assessment'
        ? 'Live Gemini AI Symptom Assessment (Scan Skipped)'
        : 'Friendly Symptom & Profile Analysis';

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DED2] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
            <span className={report.source === 'questionnaire_estimate' ? 'text-[#8A6B3F]' : 'text-[#4A6150]'}>
              {sourceLabel}
            </span>
            <span className="text-[#B8AEA0]">·</span>
            <span className="font-mono-tabular text-[#6B635B] font-normal">
              {new Date(report.analyzedAt).toLocaleString()}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A]">Your Friendly Skin Analysis &amp; Transformation Plan</h1>
          <p className="text-sm text-[#56504A] max-w-3xl">{report.summary}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {typeof window !== 'undefined' && 'speechSynthesis' in window && (
            <button
              type="button"
              onClick={toggleVoiceReadout}
              className={`inline-flex items-center gap-2 px-4 py-2 border text-xs font-medium uppercase tracking-wider cursor-pointer ${
                speaking
                  ? 'bg-[#4A6150] text-white border-[#4A6150]'
                  : 'bg-white text-[#1E1C1A] border-[#D8CFC2] hover:bg-[#F3EDE3]'
              }`}
            >
              {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
              <span>{speaking ? 'Stop Talking' : 'Talk / Read Analysis Aloud'}</span>
            </button>
          )}
          {report.frontPreviewImage && (
            <button
              type="button"
              onClick={onDeleteReportImages}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#DFB9B5] text-xs text-[#8C3B32] hover:bg-[#FDF3F2] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Photo</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="px-5 py-2 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider hover:bg-[#34302C] cursor-pointer"
          >
            Update Routine
          </button>
        </div>
      </div>

      {report.redFlagsDetected && (
        <div className="p-4 bg-[#FDF3F2] border border-[#D89A94] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#8C3B32] shrink-0 mt-0.5" />
          <div className="text-xs text-[#6B2720] space-y-1">
            <p className="font-semibold uppercase tracking-wider">Medical Attention Recommended</p>
            <p>{report.redFlagGuidance}</p>
          </div>
        </div>
      )}

      {/* Friendly Conversational Overview */}
      <section className="p-6 sm:p-8 bg-[#F3EDE3] border border-[#D8CFC2] space-y-4">
        <div className="flex items-center gap-2 text-[#4A6150]">
          <HeartHandshake className="w-5 h-5" />
          <span className="text-xs uppercase tracking-[0.18em] font-semibold">Friendly Skin Coach Summary</span>
        </div>
        <p className="text-base sm:text-lg text-[#1E1C1A] leading-relaxed">{friendlyNote}</p>
        {report.primaryConclusion && (
          <div className="pt-3 border-t border-[#DFD7C8]">
            <p className="text-xs uppercase tracking-[0.16em] text-[#4A6150] font-semibold mb-1">
              Most Likely Skin Pattern Identified
            </p>
            <p className="text-sm text-[#1E1C1A] leading-relaxed font-medium">{report.primaryConclusion}</p>
          </div>
        )}
      </section>

      {/* Interactive AI Follow-Up Questions & Live Dialogue */}
      <section className="bg-white border border-[#D8CFC2] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#4A6150]" />
            <h2 className="text-2xl font-medium text-[#1E1C1A]">Talk With the AI · Quick Follow-Up Questions</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="text-xs font-medium text-[#4A6150] hover:underline cursor-pointer"
          >
            Open Full Dermatologist Chat →
          </button>
        </div>
        <p className="text-xs text-[#6B635B]">
          Tap any question below or share an update in your own words—your AI skin coach will respond right here:
        </p>

        <div className="flex flex-wrap gap-2">
          {followUpQuestions.map((fq) => (
            <button
              key={fq}
              type="button"
              onClick={() => askInlineFollowUp(`My answer/question about "${fq}": `)}
              className="text-left px-3 py-2 bg-[#FAF7F2] border border-[#D8CFC2] text-xs text-[#1E1C1A] hover:border-[#4A6150] hover:bg-[#F3EDE3] transition-colors cursor-pointer"
            >
              {fq}
            </button>
          ))}
        </div>

        {qaThread.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[#EFE9DF]">
            {qaThread.map((item, i) => (
              <div key={i} className="space-y-2 text-xs">
                <p className="font-medium text-[#1E1C1A]">You: {item.q}</p>
                <p className="p-3.5 bg-[#FAF7F2] border border-[#E6DED2] text-[#1E1C1A] leading-relaxed whitespace-pre-line">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askInlineFollowUp(followUpInput);
          }}
          className="flex gap-2 pt-1"
        >
          <input
            type="text"
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="Reply to the AI's questions or ask about a specific product, mask, or hormone flare..."
            className="flex-1 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
          />
          <button
            type="submit"
            disabled={followUpLoading || !followUpInput.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider disabled:opacity-50 cursor-pointer"
          >
            <span>{followUpLoading ? 'Replying...' : 'Ask AI'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </section>

      {/* All Perspectives & Care Options */}
      <section className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Balanced Perspectives</p>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#1E1C1A] mt-0.5">All Options &amp; Skincare Opinions For You</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {perspectives.map((opt, idx) => (
            <div key={idx} className="p-5 bg-white border border-[#D8CFC2] space-y-2">
              <h3 className="text-base font-medium text-[#1E1C1A]">{opt.perspectiveTitle}</h3>
              <p className="text-xs text-[#56504A] leading-relaxed">{opt.guidance}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real Product, Mask & Treatment Suggestions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#D8CFC2] p-6 space-y-4">
          <div className="border-b border-[#EFE9DF] pb-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Curated Real Products</p>
            <h2 className="text-2xl font-medium text-[#1E1C1A]">Real Daily Product Suggestions</h2>
          </div>
          <div className="space-y-3">
            {realProducts.map((prod, idx) => (
              <div key={idx} className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="uppercase tracking-wider font-semibold text-[#4A6150]">{prod.category}</span>
                  {prod.priceTier && <span className="font-mono-tabular text-[#6B635B]">{prod.priceTier}</span>}
                </div>
                <p className="text-base font-medium text-[#1E1C1A]">{prod.brandAndName}</p>
                <p className="text-xs text-[#56504A]">{prod.whyItFits}</p>
                <p className="text-xs text-[#1E1C1A]">
                  <strong>How to use:</strong> {prod.howToUse}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F3EDE3] border border-[#E4DDD1] p-6 space-y-4">
          <div className="border-b border-[#DFD7C8] pb-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Masks &amp; Targeted Treatments</p>
            <h2 className="text-2xl font-medium text-[#1E1C1A]">Weekly Masks &amp; Treatments</h2>
          </div>
          <div className="space-y-3">
            {masksAndTreatments.map((mask, idx) => (
              <div key={idx} className="p-4 bg-white border border-[#D8CFC2] space-y-1.5 text-xs">
                <p className="text-sm font-medium text-[#1E1C1A]">{mask.name}</p>
                <p className="font-mono-tabular text-[#4A6150] font-semibold">{mask.frequency}</p>
                <p className="text-[#56504A]">{mask.benefit}</p>
                <p className="text-[#8C3B32]">
                  <strong>Caution:</strong> {mask.caution}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Women's 12-Week Skin Transformation Roadmap */}
      <section className="bg-white border border-[#D8CFC2] p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#EFE9DF] pb-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Step-By-Step Journey</p>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#1E1C1A]">How a Woman Can Transform Her Skin (Realistic 12-Week Plan)</h2>
          <p className="text-xs text-[#6B635B] mt-1">
            Healthy epidermal renewal takes 28–56+ days—consistent gentle care beats harsh quick fixes every time.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {transformationRoadmap.map((step, idx) => (
            <div key={idx} className="p-4 bg-[#FAF7F2] border border-[#E6DED2] space-y-2">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#4A6150]">{step.phase}</p>
              <h3 className="text-base font-medium text-[#1E1C1A]">{step.focus}</h3>
              <p className="text-xs text-[#56504A] leading-relaxed">{step.dailyAction}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ranked Likely Problems Differential */}
      {report.likelyProblems && report.likelyProblems.length > 0 && (
        <section className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">Differential Clues</p>
            <h2 className="text-2xl font-medium text-[#1E1C1A]">Detailed Skin Pattern Breakdown</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.likelyProblems.map((prob, idx) => (
              <div
                key={`${prob.patternName}-${idx}`}
                className={`p-5 border space-y-3 ${
                  prob.likelihood === 'Primary Match' ? 'bg-white border-[#4A6150]' : 'bg-white border-[#E6DED2]'
                }`}
              >
                <div className="space-y-1 border-b border-[#EFE9DF] pb-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <span className={prob.likelihood === 'Primary Match' ? 'text-[#4A6150]' : 'text-[#6B635B]'}>
                      {prob.likelihood}
                    </span>
                    <span className="text-[#8A6B3F]">{prob.category}</span>
                  </div>
                  <h3 className="text-xl font-medium text-[#1E1C1A]">{prob.patternName}</h3>
                </div>

                <div className="space-y-2 text-xs text-[#56504A] leading-relaxed">
                  <p>
                    <strong className="text-[#1E1C1A]">Why it matches:</strong> {prob.whyItMatches}
                  </p>
                  <p>
                    <strong className="text-[#1E1C1A]">Common triggers:</strong> {prob.commonTriggers}
                  </p>
                  <p>
                    <strong className="text-[#4A6150]">Next steps:</strong> {prob.actionableNextSteps}
                  </p>
                  <p>
                    <strong className="text-[#8C3B32]">See dermatologist when:</strong> {prob.seeDermatologistWhen}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="p-3.5 bg-[#F3EDE3] border border-[#E4DDD1] flex items-start gap-2.5 text-xs text-[#56504A]">
        <Info className="w-4 h-4 text-[#4A6150] shrink-0 mt-0.5" />
        <span>
          <strong>Educational Clarity Note:</strong> {report.lightingQualityNote} AI and questionnaire assessments provide educational differential guidance—never a formal medical diagnosis.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Interactive Facial Map */}
        <div className="lg:col-span-5 bg-[#F3EDE3] border border-[#E4DDD1] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#6B635B]">
            <span className="uppercase tracking-wider font-semibold">Highlighted Facial Regions</span>
            <span className="font-mono-tabular">{observations.length} Characteristics</span>
          </div>

          <div className="relative overflow-hidden border border-[#D8CFC2] bg-[#FAF7F2]">
            <img
              src={report.frontPreviewImage || scanCalibrationImg}
              alt="Facial observation reference map"
              className="w-full h-[420px] object-cover"
            />
            {observations.map((obs, idx) => {
              const isActive = idx === selectedIndex;
              const x = Math.min(88, Math.max(12, Number(obs.xPercent) || 50));
              const y = Math.min(88, Math.max(12, Number(obs.yPercent) || 50));
              return (
                <button
                  key={`${obs.characteristic}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  title={obs.characteristic}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 text-[10px] font-mono-tabular font-semibold transition-transform cursor-pointer flex items-center justify-center ${
                    isActive
                      ? 'bg-[#1E1C1A] text-[#FAF7F2] border-[#C8A97E] scale-125 z-20'
                      : 'bg-[#FAF7F2]/90 text-[#1E1C1A] border-[#4A6150] hover:scale-110 z-10'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#6B635B]">
            Select any numbered facial marker or list item to inspect visible observations, possible explanations, confidence limits, and next steps.
          </p>
        </div>

        {/* Selected Observation Detail + Full 14 Characteristics Table */}
        <div className="lg:col-span-7 space-y-6">
          {activeObs && (
            <div className="bg-white border border-[#D8CFC2] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6DED2] pb-3">
                <div>
                  <span className="font-mono-tabular text-xs text-[#4A6150] uppercase tracking-wider">
                    Region: {activeObs.region.replace('_', ' ')}
                  </span>
                  <h2 className="text-2xl font-medium text-[#1E1C1A]">{activeObs.characteristic}</h2>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono-tabular">
                  <span>Level: <strong>{activeObs.severityLevel}</strong></span>
                  <span>·</span>
                  <span>Confidence: <strong>{activeObs.confidence}</strong></span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#6B635B] font-semibold mb-1">Observation</p>
                  <p className="text-[#1E1C1A] leading-relaxed">{activeObs.whatIsVisible}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#6B635B] font-semibold mb-1">Possible Explanations</p>
                  <p className="text-[#56504A] leading-relaxed">{activeObs.possibleExplanations}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#4A6150] font-semibold mb-1">Suggested Next Steps</p>
                  <p className="text-[#1E1C1A] leading-relaxed">{activeObs.suggestedNextSteps}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#8C3B32] font-semibold mb-1">When Professional Assessment Is Recommended</p>
                  <p className="text-[#56504A] leading-relaxed">{activeObs.seekProfessionalWhen}</p>
                </div>
              </div>
            </div>
          )}

          <div className="border border-[#E6DED2] bg-white">
            <div className="px-4 py-3 bg-[#FAF7F2] border-b border-[#E6DED2] flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-semibold text-[#1E1C1A]">All Evaluated Characteristics</span>
              <span className="text-xs text-[#6B635B]">Click row to highlight on face map</span>
            </div>
            <div className="divide-y divide-[#EFE9DF] max-h-[380px] overflow-y-auto">
              {observations.map((obs, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${obs.characteristic}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F3EDE3]' : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-tabular text-xs text-[#6B635B] w-5 shrink-0">{idx + 1}.</span>
                      <div className="truncate">
                        <p className="text-sm font-medium text-[#1E1C1A] truncate">{obs.characteristic}</p>
                        <p className="text-xs text-[#6B635B] truncate">{obs.whatIsVisible}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono-tabular text-xs">
                      <span className="text-[#1E1C1A] font-medium">{obs.severityLevel}</span>
                      <span className="block text-[11px] text-[#6B635B]">{obs.confidence} conf.</span>
                    </div>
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

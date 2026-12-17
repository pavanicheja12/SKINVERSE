import React, { useEffect, useState } from 'react';
import { AlertTriangle, Send, ShieldAlert, Sparkles, Square, Trash2, Volume2 } from 'lucide-react';
import type { ChatMessage, SkinAnalysisReport, SkinProfile, SkinversePage } from '../types/skinverse';

interface ChatProps {
  profile: SkinProfile;
  latestReport: SkinAnalysisReport | null;
  messages: ChatMessage[];
  aiConfigured: boolean | null;
  onUpdateMessages: (next: ChatMessage[]) => void;
  onNavigate: (page: SkinversePage) => void;
}

const SUGGESTED_QUESTIONS = [
  'Give me real product, mask & treatment suggestions for my skin',
  'How can a woman transform her skin step by step?',
  'Why is my skin breaking out?',
  'Why do I have dark spots?',
  'How can I manage oily skin?',
  'Why does my face feel dry?',
  'What causes acne scars?',
  'How should I build a skincare routine?',
  'Can I combine these two skincare ingredients?',
  'Why is my skin becoming irritated?',
  'When should I visit a dermatologist?',
];

const RED_FLAG_REGEX = /(bleed|blister|swell|throat|breath|fever|rapidly growing|changing mole|oozing|pus|severe pain)/i;

function buildOfflineEducationalFallback(question: string, profile: SkinProfile): string {
  const q = question.toLowerCase();
  const baseIntro = `[Offline Educational Reference — Live Gemini AI is not configured yet in Secrets. Tailored using your ${profile.skinType} skin profile & ${profile.sensitivity} sensitivity.]\n\n`;

  if (q.includes('break') || q.includes('acne')) {
    return (
      baseIntro +
      `Breakouts usually stem from follicular sebum buildup, sticky dead skin cells, Cutibacterium acnes inflammation, hormonal shifts, or barrier stress from overly harsh cleansers. Given your ${profile.skinType} skin, focus on a gentle cleanser, one evidence-backed pore active (such as salicylic acid or low-strength adapalene/retinol on alternate nights), and non-comedogenic hydration.\n\nClarifying follow-ups: Are your breakouts mostly blackheads/whiteheads or deep tender bumps? And what active products have you introduced in the last 4 weeks?`
    );
  }
  if (q.includes('dark spot') || q.includes('pigment')) {
    return (
      baseIntro +
      `Dark spots commonly follow healed blemishes (post-inflammatory hyperpigmentation), cumulative UV exposure, or hormonal/heat-sensitive melasma patterns. Consistent daily broad-spectrum SPF 30–50+ (ideally tinted with iron oxides) prevents existing marks from darkening, while gentle niacinamide, alpha arbutin, or azelaic acid support gradual evening over 8–12+ weeks.\n\nClarifying follow-ups: Did these spots appear after pimples or gradually over sun-exposed cheeks? Has any individual spot changed border, size, or bled?`
    );
  }
  if (q.includes('oily')) {
    return (
      baseIntro +
      `Managing excess oil works best by moderating sebum gently rather than stripping your skin dry—over-washing often damages the barrier and increases redness. A gentle amino-acid gel cleanser, 2%–5% niacinamide serum, lightweight gel moisturizer, and matte/fluid SPF help balance shine.\n\nClarifying follow-ups: Is shine mostly along your forehead and nose or across your cheeks too? Does your skin ever feel tight right after cleansing?`
    );
  }
  if (q.includes('dry') || q.includes('flak')) {
    return (
      baseIntro +
      `Facial dryness happens when your stratum corneum loses intercellular lipids (ceramides/cholesterol) and surface water faster than it can retain them—often worsened by hot water, dry air, or frequent exfoliating acids. Apply a hyaluronic acid/glycerin serum onto slightly damp skin and seal promptly with a fragrance-free ceramide cream.\n\nClarifying follow-ups: Do you notice stinging when applying plain moisturizer, or any itchy scaly patches around eyebrows/cheeks?`
    );
  }
  if (q.includes('scar')) {
    return (
      baseIntro +
      `Post-acne marks fall into two groups: flat pink/brown color marks (PIE/PIH) that fade gradually with sunscreen, azelaic acid, and retinoids; and true indented or raised scars caused by deeper dermal collagen remodeling, which topical creams cannot remodel alone and respond best to in-clinic dermatologic treatments.\n\nClarifying follow-ups: Are the marks flat discoloration or pitted/raised texture? Are new breakouts still actively forming nearby?`
    );
  }
  if (q.includes('combine') || q.includes('ingredient')) {
    return (
      baseIntro +
      `General rule for safe layering: keep Vitamin C + Sunscreen in the morning, and alternate potentially irritating evening actives (such as retinoids, glycolic/lactic AHAs, salicylic BHA, and benzoyl peroxide) on separate nights. You can check any exact two-ingredient pair inside SKINVERSE's Cosmetologist & Ingredient Library.\n\nClarifying follow-ups: Which two ingredients or products are you hoping to pair, and how does your skin currently tolerate actives?`
    );
  }
  if (q.includes('irritat') || q.includes('burn') || q.includes('sting')) {
    return (
      baseIntro +
      `Sudden stinging or redness usually signals a temporarily compromised skin barrier or contact sensitization to fragrance, essential oils, alcohol, or overlapping acids/retinoids. Pause all exfoliants and retinoids for 2–3 weeks and return to a bland cleanser, ceramide/panthenol moisturizer, and mineral zinc oxide sunscreen.\n\nClarifying follow-ups: Did irritation begin after adding a new product, and are you experiencing any blistering, oozing, or swelling?`
    );
  }
  if (q.includes('dermatologist') || q.includes('visit') || q.includes('doctor')) {
    return (
      baseIntro +
      `Schedule an in-person board-certified dermatologist visit for: any changing, asymmetric, multi-colored, or bleeding mole; deep painful cystic acne or scarring; persistent rashes with scale, oozing, or severe itching; stubborn melasma; or any skin issue not improving after 8–12 weeks of gentle care. Seek urgent care immediately for lip/eye/throat swelling or fever with blistering rash.`
    );
  }
  if (q.includes('product') || q.includes('mask') || q.includes('treatment') || q.includes('transform') || q.includes('women') || q.includes('woman')) {
    return (
      `Hi${profile.name ? ` ${profile.name}` : ''}! Here is a friendly, realistic look at real products, masks, treatments, and how a woman can steadily transform her skin over 8–12+ weeks:\n\n` +
      `• Daily Foundation for ${profile.skinType} skin (${profile.sensitivity} sensitivity): CeraVe Hydrating Facial Cleanser (or La Roche-Posay Toleriane Purifying if oily) + Vanicream Daily Facial Moisturizer (5 ceramides + squalane) + EltaMD UV Clear SPF 46.\n` +
      `• Targeted Treatments: The Ordinary Azelaic Acid Suspension 10% (calms redness & fades marks), Paula's Choice 2% BHA Liquid (clogged pores, 2x/week), or Differin Adapalene 0.1% (evening breakout/texture renewal—skip if pregnant or nursing).\n` +
      `• Weekly Masks: La Roche-Posay Cicaplast Baume B5+ as an overnight recovery mask for dry/stinging cheeks, Innisfree Super Volcanic Pore Clay Mask 1x/week for T-zone oil, or Bioderma Hydrabio Mask for deep hydration.\n` +
      `• How Women Transform Skin Steadily: Weeks 1–2 calm & protect your barrier; Weeks 3–6 add one evening active + weekly mask while respecting hormonal cycle shifts; Weeks 7–12 let a full 28–56 day renewal cycle brighten tone and smooth texture.\n\n` +
      `Quick follow-ups for you: What is your budget preference, and are you currently pregnant, nursing, or noticing breakouts around your jawline before your period?`
    );
  }
  return (
    baseIntro +
    `For your ${profile.skinType} skin (${profile.sensitivity} sensitivity), start with four foundational steps: (1) gentle pH-balanced cleanser, (2) targeted barrier or tone serum aligned with your primary goals (${profile.concerns.slice(0, 2).join(', ') || 'balanced clarity'}), (3) ceramide moisturizer, and (4) daily broad-spectrum SPF 30–50+.\n\nClarifying follow-ups: Which single concern matters most to you over the next 8 weeks, and do any products currently sting on contact?`
  );
}

export const PersonalDermatologistChatView: React.FC<ChatProps> = ({
  profile,
  latestReport,
  messages,
  aiConfigured,
  onUpdateMessages,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = (msgId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;
    if (!textToSend) setInput('');

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    onUpdateMessages(nextHistory);
    setLoading(true);

    const hasWarningSignal = RED_FLAG_REGEX.test(clean);

    try {
      const res = await fetch('/api/dermatologist-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          profile,
          latestReportSummary: latestReport ? `${latestReport.summary} Views: ${latestReport.viewsAnalyzed.join(', ')}` : '',
        }),
      });
      const payload = await res.json();

      if (!res.ok) {
        const assistantMsg: ChatMessage = {
          id: `msg_a_${Date.now()}`,
          role: 'assistant',
          text: buildOfflineEducationalFallback(clean, profile),
          createdAt: new Date().toISOString(),
          source: 'educational_reference',
          warningBanner: hasWarningSignal
            ? 'Warning sign mentioned: if you notice lip/eye swelling, blistering, fever, bleeding moles, or rapidly worsening pain, stop cosmetics and seek urgent in-person medical care.'
            : undefined,
        };
        onUpdateMessages([...nextHistory, assistantMsg]);
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        text: payload.reply,
        createdAt: new Date().toISOString(),
        source: 'ai_chat',
        warningBanner: hasWarningSignal
          ? 'Possible medical warning signs noted in your message. Please seek prompt in-person evaluation by a dermatologist or physician.'
          : undefined,
      };
      onUpdateMessages([...nextHistory, assistantMsg]);
    } catch {
      const assistantMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        text: buildOfflineEducationalFallback(clean, profile),
        createdAt: new Date().toISOString(),
        source: 'educational_reference',
      };
      onUpdateMessages([...nextHistory, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DED2] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#4A6150] font-semibold">
            Personal Skincare Consultation · Educational AI Assistant
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#1E1C1A] mt-1">Personal Dermatologist Guidance</h1>
          <p className="text-sm text-[#56504A] mt-1">
            Tailored to your <strong className="capitalize">{profile.skinType}</strong> skin profile, sensitivity ({profile.sensitivity}), and latest assessment. Does not diagnose medical disease or prescribe prescription drugs.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono-tabular text-[#6B635B]">
            {aiConfigured ? 'Live Gemini AI Connected' : 'Offline Educational Reference Mode'}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateMessages([])}
              className="inline-flex items-center gap-1 text-[#8C3B32] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Suggested Topics Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="p-5 bg-[#F3EDE3] border border-[#E4DDD1] space-y-3">
            <h2 className="text-xl font-medium text-[#1E1C1A]">Ask About Your Skin</h2>
            <p className="text-xs text-[#56504A]">
              Choose a question or type your own routine, symptom, or ingredient pairing question.
            </p>
            <div className="space-y-1.5 pt-1">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full text-left px-3 py-2 bg-[#FAF7F2] border border-[#DFD7C8] text-xs text-[#1E1C1A] hover:border-[#4A6150] hover:bg-white transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E6DED2] space-y-2 text-xs text-[#56504A]">
            <p className="font-semibold uppercase tracking-wider text-[#1E1C1A]">Profile Context Active</p>
            <p>Type: <strong className="capitalize">{profile.skinType}</strong> · Age: <strong>{profile.ageRange}</strong></p>
            <p>Sensitivity: <strong className="capitalize">{profile.sensitivity}</strong></p>
            {profile.allergies.length > 0 && <p>Avoid list: {profile.allergies.join(', ')}</p>}
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="text-[#4A6150] font-medium hover:underline cursor-pointer pt-1"
            >
              Edit Skin Profile →
            </button>
          </div>
        </aside>

        {/* Chat Workspace */}
        <div className="lg:col-span-8 flex flex-col bg-white border border-[#D8CFC2] min-h-[540px]">
          <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#E6DED2] flex items-center justify-between text-xs text-[#6B635B]">
            <span>SKINVERSE Educational Dermatology Assistant (Not a licensed human doctor)</span>
            <span className="font-mono-tabular">AAD · DermNet · NHS · WHO</span>
          </div>

          <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[500px]">
            {messages.length === 0 && (
              <div className="py-12 text-center max-w-md mx-auto space-y-3">
                <Sparkles className="w-6 h-6 text-[#4A6150] mx-auto" />
                <h3 className="text-2xl font-medium text-[#1E1C1A]">How can I help your skin today?</h3>
                <p className="text-xs text-[#6B635B] leading-relaxed">
                  Ask why breakouts or dark spots appear, how to safely combine actives, or when a concern warrants an in-person dermatologist exam.
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[86%] p-4 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#1E1C1A] text-[#FAF7F2]'
                      : 'bg-[#FAF7F2] border border-[#E6DED2] text-[#1E1C1A]'
                  }`}
                >
                  {msg.warningBanner && (
                    <div className="mb-3 p-2.5 bg-[#FDF3F2] border border-[#D89A94] text-xs text-[#8C3B32] flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{msg.warningBanner}</span>
                    </div>
                  )}
                  {msg.text}
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] font-mono-tabular text-[#8A8178]">
                    {msg.role === 'user'
                      ? 'You'
                      : msg.source === 'ai_chat'
                        ? 'SKINVERSE AI Educator'
                        : 'Friendly Skincare Guide'}
                    {' · '}
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.role === 'assistant' && typeof window !== 'undefined' && 'speechSynthesis' in window && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-[#4A6150] hover:underline cursor-pointer"
                    >
                      {speakingMsgId === msg.id ? (
                        <>
                          <Square className="w-2.5 h-2.5" />
                          <span>Stop Voice</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-xs text-[#6B635B] italic">Reviewing your profile and formulation context...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-[#E6DED2] bg-[#FAF7F2] flex gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about breakouts, hyperpigmentation, active pairing, barrier stinging..."
              className="flex-1 px-4 py-2.5 bg-white border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#4A6150]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E1C1A] text-[#FAF7F2] text-sm font-medium hover:bg-[#34302C] disabled:opacity-50 cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="px-4 py-2 bg-[#F3EDE3] border-t border-[#E6DED2] text-[11px] text-[#56504A] flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#8A6B3F] shrink-0" />
            <span>
              Seek prompt medical care for changing/bleeding moles, widespread blistering, fever with rash, or facial/throat swelling.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

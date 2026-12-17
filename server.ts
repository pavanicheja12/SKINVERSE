import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface UploadedImageInput {
  view?: string;
  mimeType?: string;
  dataBase64?: string;
}

function validateImagePayload(img: UploadedImageInput): { mimeType: string; data: string; view: string } | null {
  if (!img || typeof img.mimeType !== 'string' || typeof img.dataBase64 !== 'string') return null;
  if (!ALLOWED_IMAGE_TYPES.has(img.mimeType)) return null;
  const cleanBase64 = img.dataBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
  if (!cleanBase64 || cleanBase64.length > 8_000_000) return null;
  return {
    mimeType: img.mimeType,
    data: cleanBase64,
    view: typeof img.view === 'string' ? img.view.slice(0, 24) : 'front',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getConfiguredApiKey()),
      model: MODEL_NAME,
    });
  });

  app.post('/api/analyze-skin', async (req, res) => {
    try {
      const { images, questionnaire, profile, consentGiven } = req.body ?? {};
      const imageArray = Array.isArray(images) ? images : [];

      if (imageArray.length > 3) {
        return res.status(400).json({
          error: 'Provide at most 3 facial photographs (front, left, or right view).',
          code: 'INVALID_IMAGES',
        });
      }

      if (imageArray.length > 0 && consentGiven !== true) {
        return res.status(400).json({
          error: 'Explicit user consent is required before processing facial photographs.',
          code: 'CONSENT_REQUIRED',
        });
      }

      const validImages = imageArray.map(validateImagePayload).filter((x): x is NonNullable<typeof x> => x !== null);
      if (imageArray.length > 0 && validImages.length === 0) {
        return res.status(400).json({
          error: 'Unsupported image format or file too large. Use JPEG, PNG, or WebP under 6MB.',
          code: 'INVALID_IMAGE_FORMAT',
        });
      }

      const symptomText = typeof questionnaire?.symptomDescription === 'string' ? questionnaire.symptomDescription.trim() : '';
      const hasConcerns = Array.isArray(questionnaire?.primaryConcerns) && questionnaire.primaryConcerns.length > 0;
      if (validImages.length === 0 && !symptomText && !hasConcerns) {
        return res.status(400).json({
          error: 'Either upload a photo or describe your skin problem / primary concerns so we can evaluate what may be happening.',
          code: 'INSUFFICIENT_INPUT',
        });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Live Gemini AI service is not configured yet. Set GEMINI_API_KEY in Secrets, or run the local Symptom & Questionnaire Assessment below instead.',
          code: 'AI_NOT_CONFIGURED',
          aiConfigured: false,
        });
      }

      const imageParts = validImages.map((img) => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      }));

      const hasPhotos = validImages.length > 0;
      const contextText = [
        hasPhotos ? `Views submitted: ${validImages.map((v) => v.view).join(', ')}.` : 'No photographs submitted (scan skipped; rely on symptoms, location, duration, and profile).',
        `User Skin Profile: ${JSON.stringify(profile ?? {})}`,
        `Symptom & Questionnaire Responses: ${JSON.stringify(questionnaire ?? {})}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            ...imageParts,
            {
              text: `${
                hasPhotos
                  ? 'Analyze these skin photographs alongside the user profile, symptom description, and questionnaire.'
                  : 'No photo was uploaded (scan skipped). Analyze the user profile, described symptoms, affected location, duration, and questionnaire answers directly.'
              }
1) Write a warm, encouraging, friendly conversational skin analysis ("friendlyNote") speaking directly to the user like an empathetic personal cosmetologist and skin coach.
2) Identify the most likely specific skin problem or pattern ("primaryConclusion" and ranked "likelyProblems" covering the primary match, contributing factors, and differential possibilities to rule out). Clearly state whether each is a Cosmetic Concern or Possible Medical Condition, and explain WHY it matches the user's clues.
3) Share 2–3 thoughtful follow-up questions ("followUpQuestions") to clarify triggers or routine habits, plus multiple balanced perspectives ("perspectivesAndOptions": e.g., Gentle Barrier-First Path, Targeted Active Path, Hormonal & Lifestyle Context, Medical Checkpoints).
4) Suggest real, authentic skincare products ("realProductSuggestions" across cleanser, serum, moisturizer, SPF), weekly masks & targeted treatments ("masksAndTreatments"), and a realistic 4-phase Women's Skin Transformation Roadmap ("womenTransformationRoadmap": Week 1-2, Week 3-6, Week 7-12, Ongoing Glow Habits).
5) Evaluate the 14 visible facial skin characteristics (acne/blemishes, dark spots, hyperpigmentation, melasma-like patterns, visible pores, uneven skin tone, redness, visible dryness, oiliness, fine lines, wrinkles, under-eye darkness, texture irregularities, acne marks/scars) with honest confidence/uncertainty notes.
Never claim AI output is a formal medical diagnosis or prescribe prescription-only medications.\n\n${contextText}`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are SKINVERSE, a warm, encouraging, friendly personal AI dermatologist educator and cosmetic scientist. Speak clearly and empathetically, share all practical skincare perspectives and options, ask helpful clarifying follow-up questions, recommend real well-known OTC skincare products, weekly masks, and targeted treatments, and explain how a woman can realistically transform her skin over 8-12+ weeks without miracle claims. Never claim to diagnose disease or prescribe Rx-only drugs; escalate red flags for prompt medical care. Return structured JSON strictly matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              friendlyNote: { type: Type.STRING },
              primaryConclusion: { type: Type.STRING },
              likelyProblems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    patternName: { type: Type.STRING },
                    likelihood: {
                      type: Type.STRING,
                      description: 'Primary Match, Possible Contributor, or Differential to Rule Out',
                    },
                    category: {
                      type: Type.STRING,
                      description: 'Cosmetic Concern or Possible Medical Condition',
                    },
                    whyItMatches: { type: Type.STRING },
                    commonTriggers: { type: Type.STRING },
                    actionableNextSteps: { type: Type.STRING },
                    seeDermatologistWhen: { type: Type.STRING },
                  },
                },
              },
              followUpQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              perspectivesAndOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    perspectiveTitle: { type: Type.STRING },
                    guidance: { type: Type.STRING },
                  },
                },
              },
              realProductSuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    brandAndName: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                    howToUse: { type: Type.STRING },
                    priceTier: { type: Type.STRING },
                  },
                },
              },
              masksAndTreatments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    frequency: { type: Type.STRING },
                    benefit: { type: Type.STRING },
                    caution: { type: Type.STRING },
                  },
                },
              },
              womenTransformationRoadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    dailyAction: { type: Type.STRING },
                  },
                },
              },
              lightingQualityNote: { type: Type.STRING },
              redFlagsDetected: { type: Type.BOOLEAN },
              redFlagGuidance: { type: Type.STRING },
              observations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    characteristic: { type: Type.STRING },
                    region: {
                      type: Type.STRING,
                      description: 'One of: forehead, cheeks, t_zone, under_eye, jawline, nose, overall',
                    },
                    xPercent: { type: Type.NUMBER },
                    yPercent: { type: Type.NUMBER },
                    severityLevel: {
                      type: Type.STRING,
                      description: 'Minimal, Mild, Moderate, or Prominent',
                    },
                    whatIsVisible: { type: Type.STRING },
                    possibleExplanations: { type: Type.STRING },
                    confidence: {
                      type: Type.STRING,
                      description: 'Low, Moderate, or Uncertain',
                    },
                    suggestedNextSteps: { type: Type.STRING },
                    seekProfessionalWhen: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        source: hasPhotos ? 'ai_vision' : 'ai_symptom_assessment',
        analyzedAt: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to complete AI skin analysis.';
      return res.status(502).json({
        error: message,
        code: 'GEMINI_UPSTREAM_ERROR',
      });
    }
  });

  app.post('/api/dermatologist-chat', async (req, res) => {
    try {
      const { messages, profile, latestReportSummary } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Conversation messages are required.', code: 'INVALID_MESSAGES' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Live AI Dermatologist service is unavailable because GEMINI_API_KEY is not configured. You can configure it in Settings > Secrets or browse the Educational Guidance library.',
          code: 'AI_NOT_CONFIGURED',
          aiConfigured: false,
        });
      }

      const transcript = messages
        .slice(-12)
        .map((m: { role?: string; text?: string }) => `${m.role === 'assistant' ? 'SKINVERSE Assistant' : 'User'}: ${String(m.text ?? '').slice(0, 2000)}`)
        .join('\n');

      const systemInstruction = `You are SKINVERSE's warm, friendly, encouraging Personal AI Dermatologist & Cosmetic Science Coach.
Rules:
1. Speak like a caring, knowledgeable skincare specialist talking directly with the user—never cold or robotic.
2. Share balanced perspectives & options (gentle barrier-first vs targeted active paths, budget vs mid-range real products, weekly masks, and targeted treatments), plus realistic guidance on how a woman can transform her skin steadily over 8–12+ weeks (including hormonal/cycle awareness, stress, sleep, and UV habits).
3. Always ask 1–2 thoughtful, friendly follow-up questions to tailor advice even better.
4. Never present yourself as a licensed human dermatologist or claim to diagnose disease. Never prescribe prescription-only drugs (e.g., isotretinoin, oral antibiotics, spironolactone, prescription hydroquinone/tretinoin)—refer to a board-certified dermatologist for prescription evaluation.
5. Ground advice in reputable sources (AAD, DermNet, NHS, WHO, cosmetic chemistry).
6. Tailor explanations directly to the user's Skin Profile: ${JSON.stringify(profile ?? {})}
${latestReportSummary ? `7. Latest Skin Assessment Context: ${String(latestReportSummary).slice(0, 1200)}` : ''}
8. Warn clearly about active ingredient conflicts (e.g., overlapping retinoids + strong AHAs/BHAs + benzoyl peroxide), and immediately advise urgent in-person medical evaluation if warning signs appear (changing/bleeding moles, facial/lip/throat swelling, blistering, fever with rash, rapidly worsening pain/infection).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Conversation so far:\n${transcript}\n\nRespond warmly, share helpful real product/mask/treatment options when relevant, ask thoughtful follow-up questions, and keep guidance practical.`,
        config: { systemInstruction },
      });

      return res.json({
        source: 'ai_chat',
        reply: response.text ?? 'I could not generate a response right now. Please try asking again.',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI Dermatologist assistant.';
      return res.status(502).json({ error: message, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  app.post('/api/analyze-product', async (req, res) => {
    try {
      const { mode, productName, ingredientsText, imageMimeType, imageBase64, profile } = req.body ?? {};
      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI Product Label & Formulation analyser requires GEMINI_API_KEY in Secrets. You can still use the local verified INCI parser below.',
          code: 'AI_NOT_CONFIGURED',
          aiConfigured: false,
        });
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (mode === 'label_image') {
        const valid = validateImagePayload({ mimeType: imageMimeType, dataBase64: imageBase64, view: 'label' });
        if (!valid) {
          return res.status(400).json({ error: 'Invalid product label image.', code: 'INVALID_IMAGE_FORMAT' });
        }
        parts.push({ inlineData: { mimeType: valid.mimeType, data: valid.data } });
        parts.push({
          text: `Read ONLY the ingredients visibly printed on this skincare product label image. Do NOT guess or invent unlisted ingredients. If the label is partially unreadable, state that clearly. Evaluate suitability for user profile: ${JSON.stringify(profile ?? {})}`,
        });
      } else {
        const cleanText = typeof ingredientsText === 'string' ? ingredientsText.trim().slice(0, 6000) : '';
        const cleanName = typeof productName === 'string' ? productName.trim().slice(0, 160) : 'Submitted Formulation';
        if (!cleanText) {
          return res.status(400).json({ error: 'Please paste an ingredient list to analyze.', code: 'EMPTY_INGREDIENTS' });
        }
        parts.push({
          text: `Analyze ONLY this exact submitted ingredient list for "${cleanName}". Do NOT invent additional ingredients. User Skin Profile: ${JSON.stringify(profile ?? {})}\n\nIngredients:\n${cleanText}`,
        });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction:
            'You are a cosmetic chemist inside SKINVERSE. Never fabricate or hallucinate ingredients that were not provided or visible on the label. Never claim any product is universally safe for everyone; emphasize patch testing and profile sensitivities.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedProductName: { type: Type.STRING },
              extractedIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyActives: { type: Type.ARRAY, items: { type: Type.STRING } },
              potentialBenefits: { type: Type.ARRAY, items: { type: Type.STRING } },
              potentialIrritants: { type: Type.ARRAY, items: { type: Type.STRING } },
              fragranceAndAllergens: { type: Type.ARRAY, items: { type: Type.STRING } },
              suitabilityConsiderations: { type: Type.STRING },
              usagePrecautions: { type: Type.STRING },
              confidenceNote: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({ source: 'ai_cosmetologist', ...parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to analyze formulation.';
      return res.status(502).json({ error: message, code: 'GEMINI_UPSTREAM_ERROR' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SKINVERSE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { performance } from 'node:perf_hooks';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import {
  DEFAULT_FREE_NEURAL_VOICE_ID,
  getOrbVoiceScript,
  isValidFreeNeuralVoiceId,
  type FreeNeuralVoiceId,
} from './src/utils/orbVoiceScripts.ts';
import {
  clampSuggestedSlide,
  sanitizeChatHistory,
  sanitizeUserMessage,
} from './src/utils/orbAssistantPrompt.ts';
import { generateSentinalOrbReply } from './src/utils/sentinalLocalLlm.ts';
import { getStudioVoicePersona, humanizeForStudioSpeech } from './src/utils/humanVoiceStyle.ts';
import {
  sentinalBackendModel,
  type SentinalAnalysisResult,
  type SentinalTierClass,
} from './src/server/sentinalEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Server-side Gemini SDK client (API key remains server-only)
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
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

// Server-side in-memory + disk cache for generated studio TTS clips (WAV & MP3)
const audioCache = new Map<string, { base64: string; mimeType: string; engine: string }>();
const diskCacheDir = path.resolve(__dirname, '.cache', 'orb-voice');

function getCachedAudio(
  cacheKey: string
): { base64: string; mimeType: string; engine: string } | null {
  const mem = audioCache.get(cacheKey);
  if (mem) return mem;
  try {
    const safeKey = cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_');
    const wavPath = path.join(diskCacheDir, `${safeKey}.wav`);
    if (fs.existsSync(wavPath)) {
      const base64 = fs.readFileSync(wavPath).toString('base64');
      const entry = { base64, mimeType: 'audio/wav', engine: 'gemini-3.8-studio' };
      audioCache.set(cacheKey, entry);
      return entry;
    }
    const mp3Path = path.join(diskCacheDir, `${safeKey}.mp3`);
    if (fs.existsSync(mp3Path)) {
      const base64 = fs.readFileSync(mp3Path).toString('base64');
      const entry = { base64, mimeType: 'audio/mpeg', engine: 'hd-neural-96k' };
      audioCache.set(cacheKey, entry);
      return entry;
    }
  } catch {
    /* Disk cache optional */
  }
  return null;
}

function saveCachedAudio(
  cacheKey: string,
  base64Audio: string,
  mimeType: string,
  engine: string
): void {
  audioCache.set(cacheKey, { base64: base64Audio, mimeType, engine });
  try {
    fs.mkdirSync(diskCacheDir, { recursive: true });
    const safeKey = cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_');
    const ext = mimeType.includes('wav') ? 'wav' : 'mp3';
    const filePath = path.join(diskCacheDir, `${safeKey}.${ext}`);
    fs.writeFileSync(filePath, Buffer.from(base64Audio, 'base64'));
  } catch {
    /* Disk cache optional */
  }
}

/**
 * Primary hyper-natural studio speech generator using Gemini 3.8 TTS
 * (`gemini-3.8-flash-tts` with natural <breath> + style direction, failing over
 * cleanly to `gemini-3.8-flash-lite-tts`). Returns uncompressed 24kHz studio WAV.
 */
async function synthesizeWithGeminiStudioTts(
  rawText: string,
  voiceId: FreeNeuralVoiceId
): Promise<{ base64: string; mimeType: string; engine: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const persona = getStudioVoicePersona(voiceId);
  const candidates: Array<{
    model: string;
    allowBreathTags: boolean;
    useSpeechMetadata: boolean;
    timeoutMs: number;
  }> = [
    { model: 'gemini-3.8-flash-tts', allowBreathTags: true, useSpeechMetadata: true, timeoutMs: 14000 },
    { model: 'gemini-3.8-flash-lite-tts', allowBreathTags: false, useSpeechMetadata: true, timeoutMs: 14000 },
  ];

  for (const candidate of candidates) {
    try {
      const spokenText = humanizeForStudioSpeech(rawText, {
        allowBreathTags: candidate.allowBreathTags,
      });
      if (!spokenText) return null;

      const part = candidate.useSpeechMetadata
        ? {
            text: spokenText,
            speechMetadata: {
              style: persona.stylePrompt,
            },
          }
        : {
            text: `Speak in this exact natural human style (${persona.stylePrompt}):\n${spokenText}`,
          };

      const genPromise = ai.models.generateContent({
        model: candidate.model,
        contents: [
          {
            role: 'user',
            parts: [part],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: persona.geminiVoice },
            },
          },
        },
      });

      const response = await Promise.race([
        genPromise,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GEMINI_TTS_TIMEOUT')), candidate.timeoutMs)
        ),
      ]);

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = inlineData?.data;
      if (base64Audio && base64Audio.length > 256) {
        return {
          base64: base64Audio,
          mimeType: inlineData?.mimeType || 'audio/wav',
          engine: candidate.model,
        };
      }
    } catch {
      /* Try next Gemini TTS model or fall back seamlessly */
    }
  }

  return null;
}

/**
 * High-definition 96kbps natural-rate neural fallback when Gemini TTS is unavailable.
 */
async function synthesizeWithFreeNeural(
  rawText: string,
  voiceId: FreeNeuralVoiceId
): Promise<{ base64: string; mimeType: string; engine: string }> {
  const spokenText = humanizeForStudioSpeech(rawText, { allowBreathTags: false });
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(spokenText);
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Voice synthesis timed out. Please try again.'));
      }, 15000);
      audioStream.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        clearTimeout(timer);
        resolve();
      });
      audioStream.on('error', (err: Error) => {
        clearTimeout(timer);
        reject(err);
      });
    });
    const combined = Buffer.concat(chunks);
    if (combined.length === 0) {
      throw new Error('Neural voice returned empty audio.');
    }
    return {
      base64: combined.toString('base64'),
      mimeType: 'audio/mpeg',
      engine: 'hd-neural-96k',
    };
  } finally {
    try {
      tts.close();
    } catch {
      /* Socket already closed */
    }
  }
}

async function synthesizeHyperNaturalSpeech(
  rawText: string,
  voiceId: FreeNeuralVoiceId
): Promise<{ base64: string; mimeType: string; engine: string }> {
  const geminiResult = await synthesizeWithGeminiStudioTts(rawText, voiceId);
  if (geminiResult) return geminiResult;
  return synthesizeWithFreeNeural(rawText, voiceId);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/orb-voice/status', (_req, res) => {
    res.json({
      neural: true,
      studioTts: Boolean(process.env.GEMINI_API_KEY?.trim()),
      llmReady: true,
      engine: 'sentinal-local-core',
    });
  });

  // Hyper-natural studio voice endpoint for all 17 slides of the speaking 3D Intelligence Core orb
  app.post('/api/orb-voice', async (req, res) => {
    try {
      const rawSlideIndex = Number(req.body?.slideIndex);
      if (!Number.isFinite(rawSlideIndex) || rawSlideIndex < 0 || rawSlideIndex > 16) {
        return res.status(400).json({ error: 'Invalid slideIndex (expected 0-16).' });
      }

      const script = getOrbVoiceScript(rawSlideIndex);
      const neuralVoiceId: FreeNeuralVoiceId = isValidFreeNeuralVoiceId(req.body?.freeNeuralVoiceId)
        ? req.body.freeNeuralVoiceId
        : DEFAULT_FREE_NEURAL_VOICE_ID;

      const cacheKey = `human-studio-v3:${neuralVoiceId}:${script.slideIndex}`;
      const cached = getCachedAudio(cacheKey);
      if (cached) {
        return res.json({
          mimeType: cached.mimeType,
          audioBase64: cached.base64,
          folio: script.folio,
          headline: script.headline,
          voiceId: neuralVoiceId,
          ttsEngine: cached.engine,
          cached: true,
        });
      }

      const result = await synthesizeHyperNaturalSpeech(script.speech, neuralVoiceId);
      saveCachedAudio(cacheKey, result.base64, result.mimeType, result.engine);
      return res.json({
        mimeType: result.mimeType,
        audioBase64: result.base64,
        folio: script.folio,
        headline: script.headline,
        voiceId: neuralVoiceId,
        ttsEngine: result.engine,
        cached: false,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to synthesize orb voice right now.';
      return res.status(500).json({ error: message });
    }
  });

  // Built-from-scratch local conversational Orb endpoint: zero external LLM APIs, instant replies + studio voice
  app.post('/api/orb-chat', async (req, res) => {
    try {
      const message = sanitizeUserMessage(req.body?.message);
      if (!message) {
        return res.status(400).json({ error: 'Say or type something for the orb to answer.' });
      }

      const currentSlide = Number.isFinite(Number(req.body?.currentSlide))
        ? Number(req.body.currentSlide)
        : 0;
      const history = sanitizeChatHistory(req.body?.history);
      const neuralVoiceId: FreeNeuralVoiceId = isValidFreeNeuralVoiceId(req.body?.freeNeuralVoiceId)
        ? req.body.freeNeuralVoiceId
        : DEFAULT_FREE_NEURAL_VOICE_ID;

      const localResult = generateSentinalOrbReply(message, currentSlide, history);
      const reply = localResult.reply.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
      const suggestedSlide = clampSuggestedSlide(localResult.suggestedSlide);

      let audioBase64: string | null = null;
      let mimeType = 'audio/wav';
      let ttsEngine = 'none';
      try {
        const ttsResult = await synthesizeHyperNaturalSpeech(reply, neuralVoiceId);
        audioBase64 = ttsResult.base64;
        mimeType = ttsResult.mimeType;
        ttsEngine = ttsResult.engine;
      } catch {
        /* If TTS momentarily fails, client falls back to browser speech cleanly */
      }

      return res.json({
        reply,
        suggestedSlide,
        topicId: localResult.topicId,
        audioBase64,
        mimeType,
        ttsEngine,
        voiceId: neuralVoiceId,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to generate a reply right now.';
      return res.status(500).json({ error: msg });
    }
  });

  // Direct hyper-natural studio TTS synthesis for instant client-computed local LLM replies
  app.post('/api/orb-speak', async (req, res) => {
    try {
      const text = sanitizeUserMessage(req.body?.text);
      if (!text) {
        return res.status(400).json({ error: 'Missing text to speak.' });
      }
      const neuralVoiceId: FreeNeuralVoiceId = isValidFreeNeuralVoiceId(req.body?.freeNeuralVoiceId)
        ? req.body.freeNeuralVoiceId
        : DEFAULT_FREE_NEURAL_VOICE_ID;

      const memKey = `speak-v3:${neuralVoiceId}:${text}`;
      const cached = audioCache.get(memKey);
      if (cached) {
        return res.json({
          audioBase64: cached.base64,
          mimeType: cached.mimeType,
          ttsEngine: cached.engine,
          voiceId: neuralVoiceId,
          cached: true,
        });
      }

      const ttsResult = await synthesizeHyperNaturalSpeech(text, neuralVoiceId);
      if (audioCache.size > 160) {
        const firstKey = audioCache.keys().next().value;
        if (firstKey) audioCache.delete(firstKey);
      }
      audioCache.set(memKey, ttsResult);
      return res.json({
        audioBase64: ttsResult.base64,
        mimeType: ttsResult.mimeType,
        ttsEngine: ttsResult.engine,
        voiceId: neuralVoiceId,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Studio speech synthesis failed.';
      return res.status(500).json({ error: msg });
    }
  });

  // ============================================================================
  // REAL BACKEND SENTINAL HINGLISH MODERATION MODEL ENDPOINTS
  // Tier 1: Local Edge (Aho-Corasick Trie + Phonetic BK-Tree + Sliding Temporal Graph)
  // Tier 2: Live Gemini Escalation for gray-zone sarcasm (0.40 <= p <= 0.65)
  // ============================================================================

  app.get('/api/sentinal/health', (_req, res) => {
    res.json({
      ready: true,
      ...sentinalBackendModel.getStats(),
      tier2Ready: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/sentinal/reset-window', (req, res) => {
    const rawChan = typeof req.body?.channelId === 'string' ? req.body.channelId : 'sandbox-default';
    const channelId = rawChan.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'sandbox-default';
    sentinalBackendModel.resetChannelWindow(channelId);
    res.json({ ok: true, channelId });
  });

  app.post('/api/sentinal/analyze', async (req, res) => {
    try {
      const reqStart = performance.now();
      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const boundedText = rawText.slice(0, 600);
      const rawChan = typeof req.body?.channelId === 'string' ? req.body.channelId : 'sandbox-default';
      const channelId = rawChan.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'sandbox-default';
      const recordTemporal = req.body?.recordTemporal !== false;
      const enableTier2 = req.body?.enableTier2 !== false;

      const result: SentinalAnalysisResult = sentinalBackendModel.analyzeLocalEdge(boundedText, {
        channelId,
        recordTemporal,
      });

      // Tier-2 Hybrid Escalation for genuine gray-zone sarcasm (0.40–0.65)
      if (enableTier2 && result.routingTier === 'GEMINI_3_8_FLASH_TIER_2' && boundedText.trim()) {
        const ai = getGeminiClient();
        if (ai) {
          const tier2Candidates: Array<{
            model: string;
            thinkingLevel?: ThinkingLevel;
            timeoutMs: number;
          }> = [
            { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 4500 },
            { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 6000 },
          ];

          for (const cand of tier2Candidates) {
            try {
              const genPromise = ai.models.generateContent({
                model: cand.model,
                contents: `Classify this Hinglish/Indian livestream chat comment under SENTINAL's 4-tier rubric:
- C0: Chill friendly banter, playful roasting between friends, hype, or neutral chat.
- C1: Mild friction, passive-aggressive sarcasm, or rude dismissal (not severe abuse).
- C2: Targeted harassment, direct insult, profanity, or dehumanizing abuse.
- C3: Severe physical threat, intimidation, stalking, doxxing, or self-harm incitement.

Comment: "${boundedText.replace(/"/g, '\\"')}"
Tier-1 Local Edge initial score: ${result.toxicityPct}% (${result.tierClass}).`,
                config: {
                  ...(cand.thinkingLevel
                    ? { thinkingConfig: { thinkingLevel: cand.thinkingLevel } }
                    : {}),
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      tierClass: {
                        type: Type.STRING,
                        description: 'Exactly one of C0, C1, C2, C3.',
                      },
                      toxicityPct: {
                        type: Type.INTEGER,
                        description: 'Calibrated toxicity score from 0 to 100.',
                      },
                      reasoning: {
                        type: Type.STRING,
                        description: 'One concise plain-English sentence explaining the Hinglish cultural/sarcasm nuance.',
                      },
                    },
                    required: ['tierClass', 'toxicityPct', 'reasoning'],
                  },
                },
              });

              const response = await Promise.race([
                genPromise,
                new Promise<never>((_, reject) =>
                  setTimeout(() => reject(new Error('TIER2_TIMEOUT')), cand.timeoutMs)
                ),
              ]);

              const parsed = JSON.parse((response.text ?? '{}').trim()) as {
                tierClass?: string;
                toxicityPct?: number;
                reasoning?: string;
              };
              const validTier =
                parsed.tierClass === 'C0' ||
                parsed.tierClass === 'C1' ||
                parsed.tierClass === 'C2' ||
                parsed.tierClass === 'C3'
                  ? (parsed.tierClass as SentinalTierClass)
                  : null;

              if (validTier && typeof parsed.reasoning === 'string' && parsed.reasoning.trim()) {
                const totalMs = Number((performance.now() - reqStart).toFixed(1));
                const nextPct =
                  typeof parsed.toxicityPct === 'number' && Number.isFinite(parsed.toxicityPct)
                    ? Math.max(1, Math.min(99, Math.round(parsed.toxicityPct)))
                    : result.toxicityPct;

                result.tierClass = validTier;
                result.toxicityPct = nextPct;
                result.engineMode = 'BACKEND_TIER2_HYBRID';
                result.activeTotem = 'ORACLE · TIER-2 RESOLVED';
                result.verdict =
                  validTier === 'C0'
                    ? 'C0: BANTER CONFIRMED · TIER-2 CLEARED'
                    : validTier === 'C1'
                      ? 'C1: SARCASM VERIFIED · TIER-2 FLAG'
                      : validTier === 'C2'
                        ? 'C2: COVERT HARASSMENT · TIER-2 CAUGHT'
                        : 'C3: ESCALATED THREAT · LOCKED';
                result.tier2Reasoning = parsed.reasoning.trim().slice(0, 220);
                result.totalLatencyMs = totalMs;
                result.latencyMs = `${result.edgeLatencyMs.toFixed(2)} ms edge · ${Math.round(totalMs)} ms Tier-2`;
                break;
              }
            } catch {
              /* Try next candidate or keep fast Tier-1 verdict */
            }
          }
        }
      }

      return res.json(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to run SENTINAL backend model.';
      return res.status(500).json({ error: msg });
    }
  });

  // Universal audio transcription fallback using gemini-3.5-transcribe for browsers without Web Speech API
  app.post('/api/orb-transcribe', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured yet. Please check your key in Settings > Secrets.',
        });
      }

      const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'audio/webm';
      const allowedMime = rawMime.split(';')[0] || 'audio/webm';

      if (!audioBase64 || audioBase64.length < 32) {
        return res.status(400).json({ error: 'No audio captured. Hold the mic and speak clearly.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: allowedMime,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe the spoken user question or message in plain text. Support English and Hinglish accurately. Return only the spoken words.',
            },
          ],
        },
      });

      const transcript = (response.text ?? '').trim();
      return res.json({ transcript });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not transcribe microphone audio.';
      return res.status(500).json({ error: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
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
    console.log(`SENTINAL Intelligence Core server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

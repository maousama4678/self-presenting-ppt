import type { FreeNeuralVoiceId } from './orbVoiceScripts.ts';

export type GeminiStudioVoiceName = 'Zephyr' | 'Puck' | 'Kore' | 'Fenrir' | 'Charon';

export interface StudioVoicePersona {
  geminiVoice: GeminiStudioVoiceName;
  stylePrompt: string;
  edgeFallbackVoice: FreeNeuralVoiceId;
}

export const STUDIO_VOICE_PERSONAS: Record<FreeNeuralVoiceId, StudioVoicePersona> = {
  'en-US-AvaMultilingualNeural': {
    geminiVoice: 'Zephyr',
    stylePrompt:
      'Ultra-natural young woman speaking casually to a friend on a close-mic podcast. Warm smiling tone, authentic micro-breaths, effortless human rhythm, subtle conversational inflection, never robotic or stiff.',
    edgeFallbackVoice: 'en-US-AvaMultilingualNeural',
  },
  'en-US-AndrewMultilingualNeural': {
    geminiVoice: 'Puck',
    stylePrompt:
      'Laid-back, charismatic young guy chatting naturally like a real podcast host. Relaxed human pacing, warm close-mic presence, genuine conversational emphasis, never robotic or announcer-like.',
    edgeFallbackVoice: 'en-US-AndrewMultilingualNeural',
  },
  'en-IN-NeerjaExpressiveNeural': {
    geminiVoice: 'Kore',
    stylePrompt:
      'Warm, expressive young Indian woman speaking effortless modern Indian English and Hinglish to a friend. Natural human breathing, lively genuine cadence, smooth conversational warmth, never robotic.',
    edgeFallbackVoice: 'en-IN-NeerjaExpressiveNeural',
  },
  'en-US-EmmaMultilingualNeural': {
    geminiVoice: 'Zephyr',
    stylePrompt:
      'Bright, witty, energetic young creator talking enthusiastically on a podcast mic. Crisp human articulation, lively natural pauses, upbeat conversational flow, completely human and never synthetic.',
    edgeFallbackVoice: 'en-US-EmmaMultilingualNeural',
  },
  'en-US-BrianMultilingualNeural': {
    geminiVoice: 'Charon',
    stylePrompt:
      'Deep, smooth, warm late-night podcast host speaking calmly right into a studio microphone. Rich natural resonance, unhurried human cadence, soft organic breaths, zero robotic flatness.',
    edgeFallbackVoice: 'en-US-BrianMultilingualNeural',
  },
};

export function getStudioVoicePersona(voiceId: FreeNeuralVoiceId): StudioVoicePersona {
  return STUDIO_VOICE_PERSONAS[voiceId] ?? STUDIO_VOICE_PERSONAS['en-US-AvaMultilingualNeural'];
}

/**
 * Rewrites tech jargon, uppercase acronyms, and awkward symbols into natural
 * spoken English so TTS voices pronounce every phrase smoothly like a real human.
 */
export function humanizeForStudioSpeech(
  rawText: string,
  options: { allowBreathTags?: boolean } = {}
): string {
  const { allowBreathTags = false } = options;
  let text = rawText.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  // Prevent TTS engines from spelling out all-caps SENTINAL or choking on tech notation
  const replacements: Array<[RegExp, string]> = [
    [/\bSENTINAL\b/g, 'Sentinal'],
    [/\bS-PRISM\b/gi, 'S Prism'],
    [/\bBK-Tree\b/gi, 'B K Tree'],
    [/\bAho-Corasick\b/gi, 'Aho Corasick'],
    [/\bROC-AUC\b/gi, 'R O C A U C'],
    [/\bMacro F1\b/gi, 'Macro F one'],
    [/\bF1\b/g, 'F one'],
    [/\bmBERT\b/g, 'M Bert'],
    [/\bMuRIL\b/g, 'Muril'],
    [/\bXLM-RoBERTa\b/gi, 'X L M Roberta'],
    [/\bIndicBERT\b/gi, 'Indic Bert'],
    [/\bWebAssembly\b/gi, 'Web Assembly'],
    [/\bSDK\b/g, 'S D K'],
    [/\bAPI\b/g, 'A P I'],
    [/\bCPU\b/g, 'C P U'],
    [/\bGPU\b/g, 'G P U'],
    [/\bTier-2\b/gi, 'Tier two'],
    [/\bTier-1\b/gi, 'Tier one'],
    [/\bO\(N\)\b/g, 'order N'],
    [/\bC0\b/g, 'Class zero'],
    [/\bC1\b/g, 'Class one'],
    [/\bC2\b/g, 'Class two'],
    [/\bC3\b/g, 'Class three'],
    [/\b0\.53\s*ms\b/gi, 'zero point five three milliseconds'],
    [/\b(\d+(?:\.\d+)?)\s*ms\b/gi, '$1 milliseconds'],
    [/\b120K\+/gi, 'over one hundred twenty thousand'],
    [/\b120,000\+/g, 'over one hundred twenty thousand'],
    [/\b93\.4K\b/gi, 'ninety-three point four thousand'],
    [/\s*—\s*/g, ', '],
    [/\s*·\s*/g, ', '],
    [/\s*\/\s*/g, ' or '],
    [/\s{2,}/g, ' '],
  ];

  for (const [pattern, replacement] of replacements) {
    text = text.replace(pattern, replacement);
  }

  // For Gemini 3.8 Flash TTS, add one natural micro-breath after the first sentence
  // when speaking multi-sentence responses so the cadence breathes like a real person.
  if (allowBreathTags && text.length >= 65 && !text.includes('<breath>')) {
    const firstSentenceEnd = text.search(/[.!?]\s+[A-Z]/);
    if (firstSentenceEnd >= 12 && firstSentenceEnd < text.length - 25) {
      text =
        text.slice(0, firstSentenceEnd + 1) +
        ' <breath> ' +
        text.slice(firstSentenceEnd + 1).trimStart();
    }
  }

  return text.trim();
}

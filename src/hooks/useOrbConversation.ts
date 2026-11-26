import { useCallback, useEffect, useRef, useState } from 'react';
import { FreeNeuralVoiceId } from '../utils/orbVoiceScripts';
import { OrbChatTurn } from '../utils/orbAssistantPrompt';
import { generateSentinalOrbReply } from '../utils/sentinalLocalLlm';
import { connectStudioVoiceChain } from '../utils/studioAudioChain';

export type OrbConversationStatus =
  | 'idle'
  | 'listening'
  | 'transcribing'
  | 'thinking'
  | 'speaking';

export interface OrbChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestedSlide?: number | null;
}

interface UseOrbConversationOptions {
  currentSlide: number;
  freeNeuralVoiceId: FreeNeuralVoiceId;
  speechEnergyRef: React.MutableRefObject<number>;
  onNavigateSlide: (slideIndex: number) => void;
  onInterruptNarration: () => void;
}

export interface UseOrbConversationReturn {
  messages: OrbChatMessage[];
  status: OrbConversationStatus;
  interimTranscript: string;
  handsFree: boolean;
  errorMessage: string | null;
  isOrbAnimated: boolean;
  toggleMic: () => void;
  stopAll: () => void;
  sendMessage: (text: string) => Promise<void>;
  clearConversation: () => void;
  toggleHandsFree: () => void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [alt: number]: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function base64ToAudioObjectUrl(base64: string, mimeType = 'audio/mpeg'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read recorded microphone audio.'));
    reader.readAsDataURL(blob);
  });
}

export function useOrbConversation({
  currentSlide,
  freeNeuralVoiceId,
  speechEnergyRef,
  onNavigateSlide,
  onInterruptNarration,
}: UseOrbConversationOptions): UseOrbConversationReturn {
  const [messages, setMessages] = useState<OrbChatMessage[]>([]);
  const [status, setStatus] = useState<OrbConversationStatus>('idle');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [handsFree, setHandsFree] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesRef = useRef<OrbChatMessage[]>(messages);
  const currentSlideRef = useRef<number>(currentSlide);
  const voiceIdRef = useRef<FreeNeuralVoiceId>(freeNeuralVoiceId);
  const handsFreeRef = useRef<boolean>(handsFree);
  const statusRef = useRef<OrbConversationStatus>(status);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);

  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackAnalyserRef = useRef<AnalyserNode | null>(null);
  const playbackSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const playbackFreqRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const playbackRafRef = useRef<number>(0);
  const lastAudioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    currentSlideRef.current = currentSlide;
  }, [currentSlide]);
  useEffect(() => {
    voiceIdRef.current = freeNeuralVoiceId;
  }, [freeNeuralVoiceId]);
  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const stopMicMeter = useCallback(() => {
    window.cancelAnimationFrame(micRafRef.current);
    micRafRef.current = 0;
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
    speechEnergyRef.current = 0;
  }, [speechEnergyRef]);

  const stopPlayback = useCallback(() => {
    window.cancelAnimationFrame(playbackRafRef.current);
    playbackRafRef.current = 0;
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current.onended = null;
      playbackAudioRef.current.onerror = null;
      playbackAudioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* Speech synthesis optional */
      }
    }
    if (lastAudioUrlRef.current) {
      URL.revokeObjectURL(lastAudioUrlRef.current);
      lastAudioUrlRef.current = null;
    }
    speechEnergyRef.current = 0;
  }, [speechEnergyRef]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        /* Already stopped */
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.ondataavailable = null;
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        /* Already inactive */
      }
      mediaRecorderRef.current = null;
    }
    stopMicMeter();
    setInterimTranscript('');
  }, [stopMicMeter]);

  const stopAll = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    stopListening();
    stopPlayback();
    setStatus('idle');
  }, [stopListening, stopPlayback]);

  const ensurePlaybackGraph = useCallback(() => {
    if (!playbackAudioRef.current) {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      playbackAudioRef.current = audio;
    }
    try {
      if (!playbackCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.86;
          const src = ctx.createMediaElementSource(playbackAudioRef.current);
          connectStudioVoiceChain(ctx, src, analyser);
          playbackCtxRef.current = ctx;
          playbackAnalyserRef.current = analyser;
          playbackSourceRef.current = src;
          playbackFreqRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
      }
      if (playbackCtxRef.current && playbackCtxRef.current.state === 'suspended') {
        playbackCtxRef.current.resume().catch(() => {});
      }
    } catch {
      /* Analyser optional */
    }
    return playbackAudioRef.current;
  }, []);

  const startPlaybackMeter = useCallback(() => {
    window.cancelAnimationFrame(playbackRafRef.current);
    const startMs = performance.now();
    let smoothed = 0.16;
    const tick = () => {
      let target = 0.25;
      if (playbackAnalyserRef.current && playbackFreqRef.current) {
        playbackAnalyserRef.current.getByteFrequencyData(playbackFreqRef.current);
        let sum = 0;
        const bins = Math.min(36, playbackFreqRef.current.length);
        for (let i = 2; i < bins; i++) sum += playbackFreqRef.current[i];
        const raw = sum / (bins * 90);
        target = Math.min(1, 0.18 + Math.pow(Math.max(0, raw), 0.72) * 0.82);
      } else {
        const t = (performance.now() - startMs) * 0.001;
        target = Math.max(0.24, Math.min(0.92, 0.52 + 0.24 * Math.sin(t * 3.1)));
      }
      smoothed += (target - smoothed) * (target > smoothed ? 0.16 : 0.08);
      speechEnergyRef.current = Math.max(0, Math.min(1, smoothed));
      playbackRafRef.current = window.requestAnimationFrame(tick);
    };
    playbackRafRef.current = window.requestAnimationFrame(tick);
  }, [speechEnergyRef]);

  const startMicRef = useRef<() => void>(() => {});

  const sendMessage = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;

      onInterruptNarration();
      stopListening();
      stopPlayback();
      setErrorMessage(null);

      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsg: OrbChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: cleaned,
      };
      const historyPayload: OrbChatTurn[] = messagesRef.current.slice(-10).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const local = generateSentinalOrbReply(cleaned, currentSlideRef.current, historyPayload);
      const replyText = local.reply.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
      const suggestedSlide = local.suggestedSlide;

      const botMsg: OrbChatMessage = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'model',
        text: replyText,
        suggestedSlide,
      };
      setMessages((prev) => [...prev.slice(-13), userMsg, botMsg]);

      if (typeof suggestedSlide === 'number') {
        onNavigateSlide(suggestedSlide);
      }

      setStatus('thinking');

      const speakWithBrowserFallback = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          setStatus('idle');
          return;
        }
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.rate = 1.02;
          utter.pitch = 1.0;
          utter.onstart = () => {
            setStatus('speaking');
            startPlaybackMeter();
          };
          utter.onend = () => {
            stopPlayback();
            setStatus('idle');
            if (handsFreeRef.current) {
              window.setTimeout(() => {
                startMicRef.current();
              }, 350);
            }
          };
          utter.onerror = () => {
            stopPlayback();
            setStatus('idle');
          };
          setStatus('speaking');
          startPlaybackMeter();
          window.speechSynthesis.speak(utter);
        } catch {
          stopPlayback();
          setStatus('idle');
        }
      };

      try {
        const res = await fetch('/api/orb-speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: replyText,
            freeNeuralVoiceId: voiceIdRef.current,
          }),
          signal: controller.signal,
        });

        const payload = (await res.json().catch(() => ({}))) as {
          audioBase64?: string | null;
          mimeType?: string;
        };

        if (controller.signal.aborted) return;

        if (res.ok && payload.audioBase64) {
          const audioUrl = base64ToAudioObjectUrl(
            payload.audioBase64,
            payload.mimeType || 'audio/mpeg'
          );
          lastAudioUrlRef.current = audioUrl;
          const audio = ensurePlaybackGraph();
          audio.src = audioUrl;
          audio.onended = () => {
            stopPlayback();
            setStatus('idle');
            if (handsFreeRef.current) {
              window.setTimeout(() => {
                startMicRef.current();
              }, 350);
            }
          };
          audio.onerror = () => {
            stopPlayback();
            speakWithBrowserFallback(replyText);
          };
          setStatus('speaking');
          startPlaybackMeter();
          await audio.play().catch(() => {
            stopPlayback();
            speakWithBrowserFallback(replyText);
          });
        } else {
          speakWithBrowserFallback(replyText);
        }
      } catch {
        if (controller.signal.aborted) return;
        speakWithBrowserFallback(replyText);
      }
    },
    [
      onInterruptNarration,
      onNavigateSlide,
      stopListening,
      stopPlayback,
      ensurePlaybackGraph,
      startPlaybackMeter,
    ]
  );

  const startLiveMicAmplitude = useCallback(
    async (): Promise<MediaStream | null> => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return null;
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.8;
          const src = ctx.createMediaStreamSource(stream);
          src.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);
          micAudioCtxRef.current = ctx;

          let smoothed = 0.12;
          const sampleMic = () => {
            analyser.getByteFrequencyData(data);
            let sum = 0;
            const bins = Math.min(40, data.length);
            for (let i = 2; i < bins; i++) sum += data[i];
            const raw = sum / (bins * 72);
            const target = Math.min(0.92, 0.14 + Math.pow(Math.max(0, raw), 0.7) * 0.78);
            smoothed += (target - smoothed) * (target > smoothed ? 0.22 : 0.1);
            speechEnergyRef.current = smoothed;
            micRafRef.current = window.requestAnimationFrame(sampleMic);
          };
          micRafRef.current = window.requestAnimationFrame(sampleMic);
        }
        return stream;
      } catch {
        return null;
      }
    },
    [speechEnergyRef]
  );

  const startMic = useCallback(async () => {
    onInterruptNarration();
    stopPlayback();
    setErrorMessage(null);
    setInterimTranscript('');

    const SpeechRec = getSpeechRecognitionCtor();

    if (SpeechRec) {
      setStatus('listening');
      // Attach live mic amplitude in parallel so the 3D orb visibly ripples to your voice
      void startLiveMicAmplitude();

      let finalTranscript = '';
      let latestInterim = '';

      try {
        const rec = new SpeechRec();
        rec.lang = 'en-IN';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;

        rec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const text = event.results[i][0]?.transcript ?? '';
            if (event.results[i].isFinal) {
              finalTranscript += `${text} `;
            } else {
              interim += text;
            }
          }
          latestInterim = interim;
          setInterimTranscript((finalTranscript + interim).trim());
        };

        rec.onerror = (event) => {
          stopMicMeter();
          recognitionRef.current = null;
          setStatus('idle');
          setInterimTranscript('');
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setErrorMessage('Microphone access was blocked. Allow mic permission or type below.');
          } else if (event.error === 'no-speech') {
            setErrorMessage('Didn’t catch that — tap the mic and speak clearly.');
          } else if (event.error !== 'aborted') {
            setErrorMessage('Mic paused — tap to speak again or type below.');
          }
        };

        rec.onend = () => {
          stopMicMeter();
          recognitionRef.current = null;
          const captured = (finalTranscript || latestInterim).trim();
          setInterimTranscript('');
          if (captured) {
            void sendMessage(captured);
          } else if (statusRef.current === 'listening') {
            setStatus('idle');
          }
        };

        rec.start();
        return;
      } catch {
        stopMicMeter();
        /* Fall through to MediaRecorder + Gemini transcription */
      }
    }

    // Universal fallback: MediaRecorder -> POST /api/orb-transcribe (gemini-3.5-transcribe)
    const stream = await startLiveMicAmplitude();
    if (!stream || typeof MediaRecorder === 'undefined') {
      setStatus('idle');
      setErrorMessage('Microphone unavailable in this browser. Type your question below.');
      return;
    }

    try {
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mediaRecorderRef.current = recorder;
      setStatus('listening');

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stopMicMeter();
        mediaRecorderRef.current = null;
        const blob = new Blob(recordedChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        recordedChunksRef.current = [];
        if (blob.size < 400) {
          setStatus('idle');
          return;
        }
        setStatus('transcribing');
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await fetch('/api/orb-transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType: blob.type || 'audio/webm' }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            transcript?: string;
            error?: string;
          };
          if (!res.ok || !data.transcript?.trim()) {
            throw new Error(data.error || 'Could not hear any speech clearly.');
          }
          await sendMessage(data.transcript.trim());
        } catch (err: unknown) {
          setStatus('idle');
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to transcribe audio right now.'
          );
        }
      };

      recorder.start();
    } catch {
      stopMicMeter();
      setStatus('idle');
      setErrorMessage('Could not start microphone recording. Try typing below.');
    }
  }, [onInterruptNarration, stopPlayback, startLiveMicAmplitude, stopMicMeter, sendMessage]);

  useEffect(() => {
    startMicRef.current = () => {
      void startMic();
    };
  }, [startMic]);

  const toggleMic = useCallback(() => {
    if (statusRef.current === 'listening') {
      // Finish recording cleanly so MediaRecorder/SpeechRecognition submits what was spoken
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          stopListening();
          setStatus('idle');
        }
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          stopListening();
          setStatus('idle');
        }
      } else {
        stopListening();
        setStatus('idle');
      }
      return;
    }

    if (statusRef.current === 'speaking') {
      stopPlayback();
    }
    void startMic();
  }, [startMic, stopListening, stopPlayback]);

  const clearConversation = useCallback(() => {
    stopAll();
    setMessages([]);
    setErrorMessage(null);
  }, [stopAll]);

  const toggleHandsFree = useCallback(() => {
    setHandsFree((prev) => !prev);
  }, []);

  useEffect(() => {
    return () => {
      stopAll();
      if (playbackCtxRef.current) {
        playbackCtxRef.current.close().catch(() => {});
        playbackCtxRef.current = null;
      }
    };
  }, [stopAll]);

  return {
    messages,
    status,
    interimTranscript,
    handsFree,
    errorMessage,
    isOrbAnimated: status === 'listening' || status === 'speaking',
    toggleMic,
    stopAll,
    sendMessage,
    clearConversation,
    toggleHandsFree,
  };
}

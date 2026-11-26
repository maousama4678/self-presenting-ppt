import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FREE_NEURAL_VOICE_ID,
  FreeNeuralVoiceId,
  getOrbVoiceScript,
  OrbSlideScript,
  resolveActiveBeatIndex,
} from '../utils/orbVoiceScripts';
import { connectStudioVoiceChain } from '../utils/studioAudioChain';

interface UseOrbNarratorOptions {
  currentSlide: number;
  totalSlides: number;
  onAdvanceSlide: () => void;
}

export interface UseOrbNarratorReturn {
  isVoiceActive: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  autoAdvance: boolean;
  freeNeuralVoiceId: FreeNeuralVoiceId;
  activeBeatIndex: number;
  errorMessage: string | null;
  currentScript: OrbSlideScript;
  speechEnergyRef: React.MutableRefObject<number>;
  toggleVoice: () => void;
  stopVoice: () => void;
  replaySlide: () => void;
  jumpToBeat: (beatIndex: number) => void;
  setFreeNeuralVoiceId: (id: FreeNeuralVoiceId) => void;
  toggleAutoAdvance: () => void;
}

function base64ToAudioObjectUrl(base64: string, mimeType = 'audio/mpeg'): string {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function useOrbNarrator({
  currentSlide,
  totalSlides,
  onAdvanceSlide,
}: UseOrbNarratorOptions): UseOrbNarratorReturn {
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);
  const [activeBeatIndex, setActiveBeatIndex] = useState<number>(0);
  const [freeNeuralVoiceId, setFreeNeuralVoiceIdState] = useState<FreeNeuralVoiceId>(
    DEFAULT_FREE_NEURAL_VOICE_ID
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState<number>(0);

  const currentScript = getOrbVoiceScript(currentSlide);

  const speechEnergyRef = useRef<number>(0);
  const activeBeatRef = useRef<number>(0);
  const currentBeatsRef = useRef(currentScript.beats);
  const clipUrlCacheRef = useRef<Map<string, string>>(new Map());
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const meterRafRef = useRef<number>(0);
  const autoAdvanceTimerRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const autoAdvanceRef = useRef<boolean>(autoAdvance);
  const currentSlideRef = useRef<number>(currentSlide);
  const onAdvanceRef = useRef<() => void>(onAdvanceSlide);

  useEffect(() => {
    currentBeatsRef.current = currentScript.beats;
  }, [currentScript]);

  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  useEffect(() => {
    currentSlideRef.current = currentSlide;
    activeBeatRef.current = 0;
    setActiveBeatIndex(0);
  }, [currentSlide]);

  useEffect(() => {
    onAdvanceRef.current = onAdvanceSlide;
  }, [onAdvanceSlide]);

  const stopAudioMeter = useCallback(() => {
    window.cancelAnimationFrame(meterRafRef.current);
    meterRafRef.current = 0;
    speechEnergyRef.current = 0;
  }, []);

  const stopPlayback = useCallback(() => {
    window.clearTimeout(autoAdvanceTimerRef.current);
    autoAdvanceTimerRef.current = 0;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.currentTime = 0;
    }

    stopAudioMeter();
    activeBeatRef.current = 0;
    setActiveBeatIndex(0);
    setIsSpeaking(false);
    setIsLoading(false);
  }, [stopAudioMeter]);

  const ensureAudioGraph = useCallback(() => {
    if (!audioElRef.current) {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audioElRef.current = audio;
    }
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.88;
          const src = ctx.createMediaElementSource(audioElRef.current);
          connectStudioVoiceChain(ctx, src, analyser);

          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          sourceNodeRef.current = src;
          freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      /* Web Audio analyser optional; playback still works */
    }
    return audioElRef.current;
  }, []);

  const startLiveAudioMeter = useCallback(
    (mode: 'analyser' | 'synthetic') => {
      stopAudioMeter();
      const startMs = performance.now();
      let smoothed = 0.15;

      const sample = () => {
        let target = 0.2;
        if (mode === 'analyser' && analyserRef.current && freqDataRef.current) {
          analyserRef.current.getByteFrequencyData(freqDataRef.current);
          let sum = 0;
          const bins = Math.min(36, freqDataRef.current.length);
          for (let i = 2; i < bins; i++) {
            sum += freqDataRef.current[i];
          }
          const raw = sum / (bins * 95);
          target = Math.min(1, 0.16 + Math.pow(Math.max(0, raw), 0.72) * 0.84);
        } else {
          const t = (performance.now() - startMs) * 0.001;
          const phraseSwell = 0.52 + 0.22 * Math.sin(t * 2.1);
          const syllableWave = 0.18 * Math.sin(t * 4.4 + 0.7) + 0.08 * Math.cos(t * 6.2);
          target = Math.max(0.24, Math.min(0.96, phraseSwell + syllableWave));
        }
        const alpha = target > smoothed ? 0.15 : 0.075;
        smoothed += (target - smoothed) * alpha;
        speechEnergyRef.current = Math.max(0, Math.min(1, smoothed));

        // Synchronize active slide beat only on boundary crossings (never 60Hz setState)
        const audio = audioElRef.current;
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          const progress = audio.currentTime / audio.duration;
          const nextBeat = resolveActiveBeatIndex(currentBeatsRef.current, progress);
          if (nextBeat !== activeBeatRef.current) {
            activeBeatRef.current = nextBeat;
            setActiveBeatIndex(nextBeat);
          }
        }

        meterRafRef.current = window.requestAnimationFrame(sample);
      };

      meterRafRef.current = window.requestAnimationFrame(sample);
    },
    [stopAudioMeter]
  );

  const fetchNeuralClipUrl = useCallback(
    async (
      slideIdx: number,
      neuralVoiceId: FreeNeuralVoiceId,
      signal?: AbortSignal
    ): Promise<string> => {
      const key = `human-studio-v3:${neuralVoiceId}:${slideIdx}`;
      const existing = clipUrlCacheRef.current.get(key);
      if (existing) return existing;

      const res = await fetch('/api/orb-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slideIndex: slideIdx,
          freeNeuralVoiceId: neuralVoiceId,
        }),
        signal,
      });

      const payload = (await res.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !payload.audioBase64) {
        throw new Error(payload.error || `Voice synthesis failed (HTTP ${res.status})`);
      }

      const url = base64ToAudioObjectUrl(payload.audioBase64, payload.mimeType || 'audio/mpeg');
      clipUrlCacheRef.current.set(key, url);
      return url;
    },
    []
  );

  const scheduleAutoAdvanceIfEnabled = useCallback(() => {
    if (autoAdvanceRef.current && currentSlideRef.current < totalSlides - 1) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        onAdvanceRef.current();
      }, 1150);
    }
  }, [totalSlides]);

  useEffect(() => {
    if (!isVoiceActive) {
      stopPlayback();
      return;
    }

    stopPlayback();
    setErrorMessage(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsLoading(true);

    fetchNeuralClipUrl(currentSlide, freeNeuralVoiceId, controller.signal)
      .then((audioUrl) => {
        if (controller.signal.aborted) return;
        const audio = ensureAudioGraph();
        audio.src = audioUrl;
        audio.onended = () => {
          stopAudioMeter();
          setIsSpeaking(false);
          scheduleAutoAdvanceIfEnabled();
        };
        audio.onerror = () => {
          stopAudioMeter();
          setIsSpeaking(false);
          setErrorMessage('Audio playback paused. Tap replay to try again.');
        };
        return audio.play().then(() => {
          if (controller.signal.aborted) return;
          activeBeatRef.current = 0;
          setActiveBeatIndex(0);
          setIsLoading(false);
          setIsSpeaking(true);
          startLiveAudioMeter(analyserRef.current ? 'analyser' : 'synthetic');

          // Silently prefetch next slide for instant transitions
          if (currentSlide + 1 < totalSlides) {
            fetchNeuralClipUrl(currentSlide + 1, freeNeuralVoiceId).catch(() => {
              /* Best-effort warm-up */
            });
          }
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setIsLoading(false);
        setIsSpeaking(false);
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to reach voice engine right now.'
        );
      });

    return () => {
      controller.abort();
    };
  }, [
    isVoiceActive,
    currentSlide,
    freeNeuralVoiceId,
    replayNonce,
    totalSlides,
    stopPlayback,
    fetchNeuralClipUrl,
    ensureAudioGraph,
    startLiveAudioMeter,
    stopAudioMeter,
    scheduleAutoAdvanceIfEnabled,
  ]);

  useEffect(() => {
    const cache = clipUrlCacheRef.current;
    return () => {
      stopPlayback();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      sourceNodeRef.current = null;
      analyserRef.current = null;
    };
  }, [stopPlayback]);

  const toggleVoice = useCallback(() => {
    setErrorMessage(null);
    setIsVoiceActive((prev) => {
      const next = !prev;
      if (next) {
        ensureAudioGraph();
      }
      return next;
    });
  }, [ensureAudioGraph]);

  const stopVoice = useCallback(() => {
    setIsVoiceActive(false);
    setAutoAdvance(false);
    stopPlayback();
  }, [stopPlayback]);

  const replaySlide = useCallback(() => {
    setErrorMessage(null);
    if (!isVoiceActive) {
      ensureAudioGraph();
      setIsVoiceActive(true);
    } else {
      setReplayNonce((n) => n + 1);
    }
  }, [isVoiceActive, ensureAudioGraph]);

  const jumpToBeat = useCallback((beatIndex: number) => {
    const beats = currentBeatsRef.current;
    if (!beats.length) return;
    const clamped = Math.max(0, Math.min(beats.length - 1, beatIndex));
    activeBeatRef.current = clamped;
    setActiveBeatIndex(clamped);

    const audio = audioElRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      const targetRatio = beats[clamped]?.startRatio ?? 0;
      audio.currentTime = Math.max(0, Math.min(audio.duration - 0.1, targetRatio * audio.duration));
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    }
  }, []);

  const setFreeNeuralVoiceId = useCallback((id: FreeNeuralVoiceId) => {
    setErrorMessage(null);
    setFreeNeuralVoiceIdState(id);
  }, []);

  const toggleAutoAdvance = useCallback(() => {
    setAutoAdvance((prev) => {
      const next = !prev;
      if (next && !isVoiceActive) {
        ensureAudioGraph();
        setIsVoiceActive(true);
      }
      return next;
    });
  }, [isVoiceActive, ensureAudioGraph]);

  return {
    isVoiceActive,
    isSpeaking,
    isLoading,
    autoAdvance,
    freeNeuralVoiceId,
    activeBeatIndex,
    errorMessage,
    currentScript,
    speechEnergyRef,
    toggleVoice,
    stopVoice,
    replaySlide,
    jumpToBeat,
    setFreeNeuralVoiceId,
    toggleAutoAdvance,
  };
}

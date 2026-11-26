import React, { useState } from 'react';
import {
  Captions,
  Columns2,
  Loader2,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  FREE_NEURAL_VOICE_OPTIONS,
  FreeNeuralVoiceId,
  OrbSlideScript,
} from '../utils/orbVoiceScripts';

interface OrbVoiceHUDProps {
  isVoiceActive: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  autoAdvance: boolean;
  splitStage: boolean;
  activeBeatIndex: number;
  freeNeuralVoiceId: FreeNeuralVoiceId;
  errorMessage: string | null;
  script: OrbSlideScript;
  lightMode: boolean;
  onReplay: () => void;
  onStop: () => void;
  onJumpToBeat: (beatIndex: number) => void;
  onToggleSplitStage: () => void;
  onSelectFreeNeuralVoice: (id: FreeNeuralVoiceId) => void;
  onToggleAutoAdvance: () => void;
}

export const OrbVoiceHUD: React.FC<OrbVoiceHUDProps> = ({
  isVoiceActive,
  isSpeaking,
  isLoading,
  autoAdvance,
  splitStage,
  activeBeatIndex,
  freeNeuralVoiceId,
  errorMessage,
  script,
  lightMode,
  onReplay,
  onStop,
  onJumpToBeat,
  onToggleSplitStage,
  onSelectFreeNeuralVoice,
  onToggleAutoAdvance,
}) => {
  const [showTranscript, setShowTranscript] = useState(false);

  if (!isVoiceActive) return null;

  const capsuleCls = lightMode
    ? 'bg-[#FFFFFF]/96 text-[#1C0A12] border-[#9D174D]/14 shadow-[0_12px_32px_-14px_rgba(157,23,77,0.18)]'
    : 'bg-[#120610]/94 text-[#FFF8F6] border-[#FFC6D4]/14 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.8)]';

  const dividerCls = lightMode ? 'bg-[#9D174D]/14' : 'bg-[#FFC6D4]/14';
  const activeBeat = script.beats[activeBeatIndex] ?? script.beats[0];

  return (
    <aside
      aria-label="Orb Voice Narrator"
      data-testid="orb-voice-hud"
      className="pointer-events-none fixed top-[62px] left-0 right-0 z-40 flex flex-col items-center gap-2 px-4"
    >
      {/* Ultra-Minimal Floating Sunset Capsule */}
      <div
        className={`pointer-events-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-1.5 transition-colors ${capsuleCls}`}
      >
        {/* Animated Equalizer / Loader */}
        <div
          aria-hidden="true"
          className="flex h-5 w-6 items-center justify-center gap-[2px] shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FB7185]" />
          ) : (
            [
              { color: '#EC4899', delay: '0ms' },
              { color: '#FB7185', delay: '120ms' },
              { color: '#F97316', delay: '240ms' },
              { color: '#FBBF24', delay: '360ms' },
            ].map((bar, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: bar.color,
                  animationDelay: bar.delay,
                }}
                className={`w-[2px] rounded-full transition-all ${
                  isSpeaking ? 'orb-wave-bar h-3' : 'h-1.5 opacity-55'
                }`}
              />
            ))
          )}
        </div>

        {/* Live Slide Beat Stepper */}
        <div
          role="group"
          aria-label="Slide narration sections"
          className="inline-flex items-center gap-1"
        >
          {script.beats.map((beat, idx) => {
            const active = idx === activeBeatIndex;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => onJumpToBeat(idx)}
                title={`${beat.tag}: ${beat.title}`}
                aria-label={`Jump to section ${idx + 1}: ${beat.tag}`}
                aria-pressed={active}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-5 bg-gradient-to-r from-[#EC4899] to-[#F97316]'
                    : 'w-2 bg-[#FB7185]/30 hover:bg-[#FB7185]/60'
                }`}
              />
            );
          })}
          <span className="ml-1 hidden md:inline font-mono-code text-[10px] font-medium uppercase tracking-[0.12em] opacity-72 whitespace-nowrap">
            {activeBeat.tag}
          </span>
        </div>

        <span aria-hidden="true" className={`h-3.5 w-px ${dividerCls}`} />

        {/* 5 Clean Human Neural Voices */}
        <div
          role="group"
          aria-label="Voice selection"
          className="inline-flex items-center gap-0.5"
        >
          {FREE_NEURAL_VOICE_OPTIONS.map((opt) => {
            const active = opt.id === freeNeuralVoiceId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectFreeNeuralVoice(opt.id)}
                aria-pressed={active}
                title={`${opt.label} — ${opt.vibe}`}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white'
                    : 'opacity-58 hover:opacity-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span aria-hidden="true" className={`hidden sm:block h-3.5 w-px ${dividerCls}`} />

        {/* Minimal Action Controls */}
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleSplitStage}
            aria-pressed={splitStage}
            data-testid="toggle-split-stage-btn"
            title="Show live PPT section spotlight beside the speaking orb"
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
              splitStage
                ? 'bg-gradient-to-r from-[#EC4899]/20 to-[#F97316]/25 text-[#F97316]'
                : 'opacity-62 hover:opacity-100'
            }`}
          >
            <Columns2 className="h-3 w-3" />
            <span>Stage</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoAdvance}
            aria-pressed={autoAdvance}
            title="Auto-advance slides after narration"
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
              autoAdvance
                ? 'bg-[#FB7185]/20 text-[#FB7185]'
                : 'opacity-58 hover:opacity-100'
            }`}
          >
            <Play className="h-2.5 w-2.5" />
            <span>Auto</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            aria-expanded={showTranscript}
            aria-label="Toggle spoken transcript"
            title="Show or hide spoken transcript"
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors cursor-pointer ${
              showTranscript
                ? 'bg-[#F97316]/20 text-[#F97316]'
                : 'opacity-58 hover:opacity-100'
            }`}
          >
            <Captions className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onReplay}
            aria-label="Replay slide narration"
            title="Replay slide narration"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full opacity-58 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label="Stop orb voice narration"
            title="Stop narration"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full opacity-58 transition-colors hover:text-[#F43F5E] hover:opacity-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Optional Transcript / Error Line (Hidden by default for pure minimal canvas) */}
      {errorMessage ? (
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-full border border-[#F43F5E]/35 px-3.5 py-1.5 text-[11px] ${
            lightMode ? 'bg-white/95 text-[#9F1239]' : 'bg-[#190810]/95 text-[#FECDD3]'
          }`}
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onReplay}
            className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FB7185] hover:underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : showTranscript ? (
        <p
          className={`pointer-events-auto max-w-[680px] rounded-2xl border px-4 py-2 text-center text-xs leading-relaxed ${capsuleCls}`}
        >
          {script.speech}
        </p>
      ) : null}
    </aside>
  );
};

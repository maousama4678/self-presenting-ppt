import React from 'react';
import { ArrowRight, AudioLines } from 'lucide-react';

interface SlideCoverProps {
  onBegin: () => void;
  onToggleVoice: () => void;
  isVoiceActive: boolean;
  isActive: boolean;
}

export const SlideCover: React.FC<SlideCoverProps> = ({
  onBegin,
  onToggleVoice,
  isVoiceActive,
}) => {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-transparent pt-[52px] pb-[44px]">
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1360px] flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
        {/* Open top breathing margin so the sculptural orb floats unencumbered */}
        <div className="h-2" aria-hidden="true" />

        {/* Center Monumental Lockup floating over the Pure Ringless Sunset Orb */}
        <div className="agr-fade delay-1 my-auto flex flex-col items-center text-center pointer-events-none">
          <h1
            className="font-display blend-text font-bold uppercase leading-[0.88] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(4.2rem, 11vw, 9rem)' }}
          >
            SENTINAL
          </h1>
          <p className="blend-text mt-4 text-xs sm:text-sm font-light uppercase tracking-[0.38em]">
            Intelligence Core · Hinglish Shield
          </p>
          <p className="mt-4 max-w-md text-sm sm:text-[15px] font-normal leading-relaxed text-[var(--stage-ink)]/90">
            0.53 ms Hinglish moderation that catches real hate and leaves friendly banter alone.
          </p>
        </div>

        {/* Serene Minimal Bottom Dock */}
        <div className="agr-fade delay-2 prism-glass rounded-2xl px-6 py-4 sm:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* 4 Quiet Hairline Metrics */}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 lg:flex-nowrap lg:gap-x-0 lg:divide-x lg:divide-[var(--stage-rule)]">
              <div className="lg:pr-6">
                <p className="font-mono-code text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#F472B6] whitespace-nowrap">
                  Macro F1
                </p>
                <p className="font-display mt-0.5 text-xl sm:text-2xl font-bold leading-none tabular-nums whitespace-nowrap text-[var(--stage-ink-strong)]">
                  95.1%
                </p>
              </div>
              <div className="lg:px-6">
                <p className="font-mono-code text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#FB7185] whitespace-nowrap">
                  Edge Speed
                </p>
                <p className="font-display mt-0.5 text-xl sm:text-2xl font-bold leading-none tabular-nums whitespace-nowrap text-[var(--stage-ink-strong)]">
                  0.53 ms
                </p>
              </div>
              <div className="lg:px-6">
                <p className="font-mono-code text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#FB923C] whitespace-nowrap">
                  Hate Recall
                </p>
                <p className="font-display mt-0.5 text-xl sm:text-2xl font-bold leading-none tabular-nums whitespace-nowrap text-[var(--stage-ink-strong)]">
                  97.6%
                </p>
              </div>
              <div className="lg:pl-6">
                <p className="font-mono-code text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#FBBF24] whitespace-nowrap">
                  Data Stack
                </p>
                <p className="font-display mt-0.5 text-xl sm:text-2xl font-bold leading-none tabular-nums whitespace-nowrap text-[var(--stage-ink-strong)]">
                  120K+
                </p>
              </div>
            </div>

            {/* Quiet Credits + Refined Voice & Begin Actions */}
            <div className="flex flex-col gap-3 border-t border-[var(--stage-rule)] pt-3 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:border-l lg:border-[var(--stage-rule)] lg:pl-6 lg:pt-0">
              <div className="text-left lg:text-right shrink-0">
                <p className="font-mono-code text-[9.5px] uppercase tracking-[0.14em] text-[var(--stage-ink-muted)] whitespace-nowrap">
                  Ms. Nisha Malhotra
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--stage-ink-strong)]/90 whitespace-nowrap">
                  Anubhav Raj Mani &amp; Satyam Ranjan
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleVoice}
                  aria-pressed={isVoiceActive}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono-code text-[10.5px] font-medium uppercase tracking-[0.12em] transition-all cursor-pointer whitespace-nowrap ${
                    isVoiceActive
                      ? 'border-transparent bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white shadow-[0_0_20px_rgba(236,72,153,0.4)]'
                      : 'border-[var(--stage-rule)] bg-[var(--stage-surface-alt)] text-[var(--stage-ink-strong)] hover:border-[#FB7185]'
                  }`}
                >
                  <AudioLines
                    className={`h-3.5 w-3.5 ${isVoiceActive ? 'text-white' : 'text-[#FB7185]'}`}
                  />
                  <span>{isVoiceActive ? 'Orb Live' : 'Hear Orb'}</span>
                </button>

                <button
                  type="button"
                  onClick={onBegin}
                  className="core-cta px-5 py-2 text-[10.5px] whitespace-nowrap shrink-0"
                >
                  <span>Begin</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { GUARDIAN_TOTEMS } from '../../utils/presentationData';
import { useOrbSync } from '../../context/OrbSyncContext';

const SPECTRUM_ACCENTS = [
  { hex: '#F472B6', name: 'Magenta Core' },
  { hex: '#FB7185', name: 'Rose Vector' },
  { hex: '#FF6B4A', name: 'Coral Shield' },
  { hex: '#FB923C', name: 'Tangerine Graph' },
  { hex: '#F97316', name: 'Sunset Threshold' },
  { hex: '#FBBF24', name: 'Solar Pulse' },
];

const BEAT_TO_TOTEM = [0, 1, 3, 5];

export const SlideTotems: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 3) {
      setActiveIdx(BEAT_TO_TOTEM[activeBeatIndex % BEAT_TO_TOTEM.length]);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const current = GUARDIAN_TOTEMS[activeIdx];
  const currentAccent = SPECTRUM_ACCENTS[activeIdx];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            04 · The Six Modules · Whole Squad Does One Job
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Six specialists, one effortless 0.53 ms pipeline
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
          Tap any module to see what it handles
        </span>
      </div>

      {/* Reference Section 3 Split: Left 5-col Open Stage over Shifted-Left 3D Core + Right 7-col 2x3 Grid */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Open 3D WebGL Core Window + Docked Active Module Readout */}
        <div className="agr-fade delay-1 flex flex-col justify-end lg:col-span-5 min-h-[220px] lg:min-h-[340px]">
          <div
            className="prism-glass rounded-2xl p-5"
            style={{ borderColor: `${currentAccent.hex}66` }}
          >
            <div className="flex items-center justify-between gap-2">
              <p
                className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: currentAccent.hex }}
              >
                Module {current.id} / 06 · {currentAccent.name}
              </p>
              <span className="font-mono-code text-[11px] font-semibold text-[var(--stage-ink-strong)] tabular-nums">
                {current.metric}
              </span>
            </div>
            <p className="font-display mt-1.5 text-2xl sm:text-3xl font-bold uppercase leading-tight text-[var(--stage-ink-strong)]">
              {current.name} ·{' '}
              <span style={{ color: currentAccent.hex }}>{current.archetype}</span>
            </p>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--stage-ink)]">
              {current.role}
            </p>
          </div>
        </div>

        {/* Right: 2x3 Obsidian Hairline Specialist Directory */}
        <div className="agr-fade delay-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          {GUARDIAN_TOTEMS.map((totem, idx) => {
            const hue = SPECTRUM_ACCENTS[idx];
            const isSelected = idx === activeIdx;
            return (
              <button
                key={totem.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                style={isSelected ? { borderColor: hue.hex } : undefined}
                className={`prism-glass relative flex flex-col justify-between overflow-hidden rounded-2xl p-4.5 text-left transition-all duration-200 cursor-pointer ${
                  isSelected ? '-translate-y-0.5' : 'opacity-82 hover:opacity-100'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] transition-opacity"
                  style={{
                    backgroundColor: hue.hex,
                    opacity: isSelected ? 1 : 0.25,
                  }}
                />

                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-code text-[11px] font-semibold tracking-[0.1em]"
                    style={{ color: hue.hex }}
                  >
                    {totem.id} · {totem.archetype}
                  </span>
                  <span className="font-mono-code text-[11px] font-medium tabular-nums text-[var(--stage-ink-muted)]">
                    {totem.metric}
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="font-display text-xl font-bold uppercase leading-tight text-[var(--stage-ink-strong)]">
                    {totem.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--stage-ink-muted)]">
                    {totem.role}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

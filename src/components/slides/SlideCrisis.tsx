import React, { useEffect, useState } from 'react';
import { useOrbSync } from '../../context/OrbSyncContext';

const CRISIS_POINTS = [
  {
    id: '01',
    accent: '#EC4899',
    metric: '64%',
    unit: 'Sneaky Hinglish Slips Past',
    title: 'Old Blocklists Get Cooked By Leetspeak',
    summary:
      'Trolls drop "b3w4k00f", "l0s3r", and stretched spellings like "ghatiyaaa" in Romanized Hindi. Basic English regexes just stare at it and do nothing.',
    example: '"Chup kr b3w4k00f, tu ek gh*tiya l0s3r hai" → Completely missed',
  },
  {
    id: '02',
    accent: '#FB7185',
    metric: '41%',
    unit: 'Chill Banter Wrongly Banned',
    title: 'Western Models Can’t Read Indian Hype',
    summary:
      'Someone types "Arre pagal bro op clutch haha, chill yaar!" and vanilla models immediately hand out a ban. Kills the whole chat vibe for no reason.',
    example: '"Arre pagal bro kya gameplay hai haha!" → Flagged by vanilla mBERT',
  },
  {
    id: '03',
    accent: '#F97316',
    metric: '180 ms+',
    unit: 'Cloud LLM Queue Lag',
    title: 'Cloud APIs Fold During Live Raids',
    summary:
      'At 50+ comments/sec, calling a remote LLM per message creates massive lag and burns your API budget before the raid even ends.',
    example: '92–180 ms cloud wait vs SENTINAL 0.53 ms local edge',
  },
];

export const SlideCrisis: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 1) {
      setActiveIdx(activeBeatIndex % CRISIS_POINTS.length);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB923C]">
            Phase 01 · The Problem (Ngl It’s Bad)
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Why regular moderation gets cooked in Indian chat
          </h2>
        </div>
        <span className="prism-glass-soft rounded-lg px-3 py-1 font-mono-code text-xs text-[var(--stage-ink-strong)] shrink-0">
          50+ msg/sec live chat · real Hinglish chaos
        </span>
      </div>

      {/* Reference Section 2 Split: Left 7-col Diagnostic Stack + Right 5-col Open Stage over Shifted 3D Core */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Interactive 3-Row Hairline Diagnostic Index */}
        <div className="agr-fade delay-1 flex flex-col justify-between gap-3.5 lg:col-span-7">
          {CRISIS_POINTS.map((item, idx) => {
            const isOpen = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                style={isOpen ? { borderColor: item.accent } : undefined}
                className={`prism-glass group flex flex-col rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer ${
                  isOpen ? '' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span
                      className="font-mono-code text-xs font-semibold shrink-0"
                      style={{ color: item.accent }}
                    >
                      {item.id}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold uppercase leading-tight text-[var(--stage-ink-strong)]">
                      {item.title}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className="font-display text-2xl sm:text-3xl font-bold leading-none tabular-nums"
                      style={{ color: item.accent }}
                    >
                      {item.metric}
                    </span>
                    <span className="block font-mono-code text-[10px] uppercase tracking-[0.1em] text-[var(--stage-ink-muted)]">
                      {item.unit}
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-3.5 border-t border-[var(--stage-rule)] pt-3.5">
                    <p className="text-sm leading-relaxed text-[var(--stage-ink)]">
                      {item.summary}
                    </p>
                    <p className="font-mono-code mt-2.5 text-xs text-[#FB923C]">
                      Signal: {item.example}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Open 3D WebGL Intelligence Core Window + Docked Telemetry Caption */}
        <div className="agr-fade delay-2 flex flex-col justify-end lg:col-span-5 min-h-[220px] lg:min-h-[360px]">
          <div className="prism-glass-soft rounded-2xl p-5">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FB923C]">
              Core Signal Distortion · High Turbulence
            </p>
            <p className="font-display mt-1.5 text-xl sm:text-2xl font-bold uppercase leading-snug text-[var(--stage-ink-strong)]">
              Hinglish switches slang, irony, and typos way faster than cloud filters can even load.
            </p>
            <p className="mt-2 font-mono-code text-[11px] text-[var(--stage-ink-muted)]">
              Live 3D core distortion reflects real-time lexical chaos in Indian stream chat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

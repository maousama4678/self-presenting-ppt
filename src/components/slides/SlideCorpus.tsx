import React, { useEffect, useState } from 'react';
import { DATASET_SOURCES } from '../../utils/presentationData';
import { useOrbSync } from '../../context/OrbSyncContext';

const SOURCE_ACCENTS = ['#EC4899', '#FB7185', '#FF6B4A', '#FB923C', '#FBBF24'];
const BEAT_TO_SOURCE = [0, 1, 2, 4];

const TAXONOMY_TIERS = [
  { code: 'C0', label: 'Chill / Hype', share: '25%', accent: '#FBBF24' },
  { code: 'C1', label: 'Sarcasm / Roast', share: '25%', accent: '#F472B6' },
  { code: 'C2', label: 'Direct Hate', share: '25%', accent: '#F97316' },
  { code: 'C3', label: 'Real Threat / Doxx', share: '25%', accent: '#F43F5E' },
];

export const SlideCorpus: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 4) {
      setSelectedIdx(BEAT_TO_SOURCE[activeBeatIndex % BEAT_TO_SOURCE.length]);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const active = DATASET_SOURCES[selectedIdx];
  const activeHue = SOURCE_ACCENTS[selectedIdx % SOURCE_ACCENTS.length];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            05 · The Data Stack · Zero Overlap, Zero Cheating
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            120,000+ clean Hinglish lines &amp; 93.4K external evals
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
          Annotator agreement κ = 0.87 · Fresh test N = 12,000
        </span>
      </div>

      {/* Interactive Proportional Telemetry Ribbon */}
      <div className="agr-fade delay-1 mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--stage-surface-alt)] p-0.5">
        {DATASET_SOURCES.map((src, idx) => (
          <button
            key={src.id}
            type="button"
            aria-label={`Inspect ${src.name}`}
            onClick={() => setSelectedIdx(idx)}
            style={{
              width: `${src.sharePct}%`,
              backgroundColor: SOURCE_ACCENTS[idx % SOURCE_ACCENTS.length],
              opacity: idx === selectedIdx ? 1 : 0.42,
            }}
            className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300 cursor-pointer"
          />
        ))}
      </div>

      {/* Main Split: Left 7-col Obsidian Dataset Ledger + Right 5-col Open 3D Core Window */}
      <div className="mt-4 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="agr-fade delay-1 flex flex-col justify-between gap-2.5 lg:col-span-7">
          {DATASET_SOURCES.map((source, idx) => {
            const isSelected = idx === selectedIdx;
            const hue = SOURCE_ACCENTS[idx % SOURCE_ACCENTS.length];
            return (
              <button
                key={source.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={isSelected ? { borderColor: hue } : undefined}
                className={`prism-glass flex items-center justify-between gap-4 rounded-2xl px-4.5 py-3 text-left transition-all cursor-pointer ${
                  isSelected ? 'scale-[1.005]' : 'opacity-82 hover:opacity-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="font-mono-code text-[11px] font-semibold"
                      style={{ color: hue }}
                    >
                      0{idx + 1}
                    </span>
                    <p className="truncate font-semibold text-sm text-[var(--stage-ink-strong)]">
                      {source.name}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate font-mono-code text-[11px] text-[var(--stage-ink-muted)]">
                    {source.role}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono-code text-sm font-semibold tabular-nums text-[var(--stage-ink-strong)]">
                    {source.displayCount}
                  </p>
                  <p className="font-mono-code text-[10px] text-[var(--stage-ink-muted)]">
                    {source.sharePct}% share
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Open 3D Core Viewport + Docked Active Source Detail Card */}
        <div className="agr-fade delay-2 flex flex-col justify-end lg:col-span-5 min-h-[210px]">
          <div
            className="prism-glass rounded-2xl p-5"
            style={{ borderColor: `${activeHue}66` }}
          >
            <p
              className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: activeHue }}
            >
              {active.tag} · {active.displayCount} rows
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-bold uppercase tracking-tight text-[var(--stage-ink-strong)]">
              {active.name}
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--stage-ink)]">
              {active.desc}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom 4-Tier Taxonomy Ribbon */}
      <div className="agr-fade delay-3 mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TAXONOMY_TIERS.map((tier) => (
          <div
            key={tier.code}
            className="prism-glass relative flex items-center justify-between overflow-hidden rounded-2xl px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{ backgroundColor: tier.accent }}
            />
            <div>
              <span
                className="font-mono-code text-xs font-semibold tracking-[0.08em]"
                style={{ color: tier.accent }}
              >
                {tier.code}
              </span>
              <p className="text-xs font-medium text-[var(--stage-ink-strong)]">
                {tier.label}
              </p>
            </div>
            <span className="font-mono-code text-sm font-semibold tabular-nums text-[var(--stage-ink-muted)]">
              {tier.share}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

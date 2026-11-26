import React, { useEffect, useState } from 'react';
import { ALL_SEVEN_MODELS } from '../../utils/presentationData';
import { useOrbSync } from '../../context/OrbSyncContext';

const MODEL_CURVES = [
  { color: '#F472B6', d: 'M 42 226 Q 48 26 356 22' },
  { color: '#FB7185', d: 'M 42 226 Q 68 58 356 22' },
  { color: '#FF6B4A', d: 'M 42 226 Q 82 72 356 22' },
  { color: '#FB923C', d: 'M 42 226 Q 98 88 356 22' },
  { color: '#F97316', d: 'M 42 226 Q 114 104 356 22' },
  { color: '#FBBF24', d: 'M 42 226 Q 138 128 356 22' },
  { color: '#C79FA9', d: 'M 42 226 Q 196 168 356 22' },
];

const BEAT_TO_MODEL = [0, 1, 3, 6];

export const SlideModelsROC: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 9) {
      setSelectedIdx(BEAT_TO_MODEL[activeBeatIndex % BEAT_TO_MODEL.length]);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const sortedModels = [...ALL_SEVEN_MODELS].reverse();
  const active = sortedModels[selectedIdx] ?? sortedModels[0];
  const activeCurve = MODEL_CURVES[selectedIdx] ?? MODEL_CURVES[0];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            10 · 7-Model Showdown · Held-Out Split N = 12,000
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            95.1% Macro F1 &amp; 0.988 AUC in 0.53 ms. Light work.
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
          Hover or tap any row to check its ROC curve
        </span>
      </div>

      {/* Main Split: Interactive Hairline Leaderboard + Glowing ROC Studio (Zero backdrop-blur) */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="agr-fade delay-1 prism-glass flex flex-col justify-between rounded-3xl p-4 sm:p-5 lg:col-span-7">
          <div className="grid grid-cols-12 border-b border-[var(--stage-rule)] pb-2 font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--stage-ink-muted)]">
            <span className="col-span-5">Model</span>
            <span className="col-span-2 text-right">Macro F1</span>
            <span className="col-span-2 text-right">AUC</span>
            <span className="col-span-3 text-right">Speed</span>
          </div>

          <div className="mt-2 flex flex-1 flex-col justify-between gap-1.5">
            {sortedModels.map((model, idx) => {
              const isSel = idx === selectedIdx;
              const curve = MODEL_CURVES[idx] ?? MODEL_CURVES[MODEL_CURVES.length - 1];
              return (
                <button
                  key={model.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => setSelectedIdx(idx)}
                  style={
                    isSel
                      ? {
                          borderColor: curve.color,
                          backgroundColor: `${curve.color}16`,
                        }
                      : undefined
                  }
                  className={`grid grid-cols-12 items-center rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    isSel
                      ? 'font-semibold text-[var(--stage-ink-strong)]'
                      : 'border-transparent text-[var(--stage-ink)] hover:bg-[var(--stage-surface-alt)]'
                  }`}
                >
                  <span className="col-span-5 flex items-center gap-2.5 truncate text-xs sm:text-sm">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: curve.color }}
                    />
                    <span className="truncate">{model.name}</span>
                  </span>
                  <span className="col-span-2 text-right font-mono-code text-xs sm:text-sm tabular-nums">
                    {model.f1.toFixed(1)}%
                  </span>
                  <span
                    className="col-span-2 text-right font-mono-code text-xs sm:text-sm tabular-nums"
                    style={{ color: isSel ? curve.color : undefined }}
                  >
                    {model.auc}
                  </span>
                  <span className="col-span-3 text-right font-mono-code text-xs tabular-nums text-[var(--stage-ink-muted)]">
                    {model.lat}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Obsidian ROC Curve Studio */}
        <div className="agr-fade delay-2 flex flex-col justify-between rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-5 text-white shadow-2xl lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: activeCurve.color }}
              >
                {active.tag}
              </p>
              <h3 className="font-display mt-0.5 text-xl sm:text-2xl font-bold uppercase text-white">
                {active.name}
              </h3>
            </div>
            <div className="text-right">
              <p
                className="font-display text-3xl font-bold leading-none tabular-nums"
                style={{ color: activeCurve.color }}
              >
                {active.auc}
              </p>
              <p className="font-mono-code mt-1 text-[10px] uppercase text-[#C79FA9]">
                ROC-AUC
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 380 250"
            className="my-3 h-52 w-full"
            aria-label="Interactive multi-model ROC curve comparison"
          >
            <rect x="42" y="22" width="314" height="204" fill="#1D0B17" stroke="rgba(255,214,228,0.16)" rx="8" />
            {[73, 124, 175].map((y) => (
              <line key={y} x1="42" y1={y} x2="356" y2={y} stroke="rgba(255,255,255,0.07)" />
            ))}
            <line x1="42" y1="226" x2="356" y2="22" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />

            {sortedModels.map((model, i) => {
              const c = MODEL_CURVES[i] ?? MODEL_CURVES[MODEL_CURVES.length - 1];
              const isSel = i === selectedIdx;
              return (
                <path
                  key={model.id}
                  d={c.d}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={isSel ? 3.5 : 1.5}
                  opacity={isSel ? 1 : 0.28}
                  style={{ transition: 'all 240ms ease' }}
                />
              );
            })}

            <text x="199" y="244" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontFamily="IBM Plex Mono" fontSize="10">
              False Positive Rate (FPR)
            </text>
            <text
              x="16"
              y="124"
              textAnchor="middle"
              fill="rgba(255,255,255,0.6)"
              fontFamily="IBM Plex Mono"
              fontSize="10"
              transform="rotate(-90 16 124)"
            >
              True Positive Rate
            </text>
          </svg>

          <div className="border-t border-pink-200/12 pt-3">
            <p className="text-xs leading-relaxed text-[#E9CDD7]">
              {active.desc}
            </p>
            <p className="mt-1.5 font-mono-code text-[11px] text-[#C79FA9]">
              {active.specs}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

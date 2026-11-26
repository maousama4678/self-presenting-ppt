import React, { useState } from 'react';
import { CONFUSION_MATRICES } from '../../utils/presentationData';

const CLASS_ACCENTS = ['#FBBF24', '#F472B6', '#FB923C', '#F43F5E'];

export const SlideConfusionMatrix: React.FC = () => {
  const [modelKey, setModelKey] = useState<'s26' | 'mbert'>('s26');
  const dataset = CONFUSION_MATRICES[modelKey];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            11 · 4×4 Confusion Matrix · Held-Out Split N = 12,000
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Clean separation across all four tiers
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setModelKey('s26')}
            className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              modelKey === 's26'
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white'
                : 'border border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#FB7185]'
            }`}
          >
            SENTINAL (95.1%)
          </button>
          <button
            type="button"
            onClick={() => setModelKey('mbert')}
            className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              modelKey === 'mbert'
                ? 'bg-[#F43F5E] text-white'
                : 'border border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#F43F5E]'
            }`}
          >
            Vanilla mBERT (81.2%)
          </button>
        </div>
      </div>

      {/* Obsidian Heatmap Table (Zero backdrop-blur) */}
      <div className="agr-fade delay-1 mt-5 overflow-x-auto rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-4 sm:p-5 text-white shadow-2xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-pink-200/12 pb-2.5 font-mono-code text-xs">
          <span className="font-semibold text-[#FB923C]">{dataset.label}</span>
          <span className="text-[#E9CDD7]">{dataset.acc}</span>
        </div>

        <table className="w-full min-w-[660px] border-separate border-spacing-2 text-center">
          <thead>
            <tr>
              <th className="p-2 text-left font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#C79FA9]">
                Actual ↓ / Predicted →
              </th>
              {dataset.classes.map((cls, cIdx) => (
                <th key={cls} className="p-2 font-mono-code text-[11px] font-semibold text-white">
                  <span style={{ color: CLASS_ACCENTS[cIdx] }} className="mr-1.5">●</span>
                  {cls}
                </th>
              ))}
              <th className="p-2 font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#FB923C]">
                Class F1
              </th>
            </tr>
          </thead>
          <tbody>
            {dataset.matrix.map((row, rIdx) => (
              <tr key={dataset.classes[rIdx]}>
                <th className="p-2 text-left font-mono-code text-xs font-semibold text-white">
                  <span style={{ color: CLASS_ACCENTS[rIdx] }} className="mr-2">●</span>
                  {dataset.classes[rIdx]}
                </th>
                {row.map((val, cIdx) => {
                  const isDiag = rIdx === cIdx;
                  const pct = ((val / dataset.totals[rIdx]) * 100).toFixed(1);
                  const cellStyle = isDiag
                    ? modelKey === 's26'
                      ? {
                          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.36), rgba(249, 115, 22, 0.28))',
                          borderColor: 'rgba(251, 146, 60, 0.58)',
                        }
                      : {
                          background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.34), rgba(251, 113, 133, 0.22))',
                          borderColor: 'rgba(244, 63, 94, 0.5)',
                        }
                    : val >= 150
                      ? {
                          background: 'rgba(244, 63, 94, 0.34)',
                          borderColor: 'rgba(251, 113, 133, 0.45)',
                        }
                      : val >= 50
                        ? {
                            background: 'rgba(251, 191, 36, 0.22)',
                            borderColor: 'rgba(251, 191, 36, 0.35)',
                          }
                        : {
                            background: 'rgba(255, 232, 240, 0.04)',
                            borderColor: 'rgba(255, 232, 240, 0.08)',
                          };
                  return (
                    <td
                      key={`${rIdx}-${cIdx}`}
                      style={cellStyle}
                      className="rounded-xl border p-2.5 font-mono-code tabular-nums text-white"
                    >
                      <div className="text-sm sm:text-base font-bold">
                        {val.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[#E9CDD7]">{pct}%</div>
                    </td>
                  );
                })}
                <td className="rounded-xl border border-[#FB923C]/40 bg-[#EC4899]/14 p-2.5 font-mono-code text-sm font-bold tabular-nums text-[#FDBA74]">
                  {dataset.perClassF1[rIdx]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Hairline Analytical Takeaways */}
      <div className="agr-fade delay-2 mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            accent: '#F472B6',
            kicker: '84% Fewer False Bans (C1 → C0)',
            body: 'Vanilla mBERT flagged 564 harmless roasts; SENTINAL cut that down to 90. Way less collateral damage.',
          },
          {
            accent: '#FB7185',
            kicker: 'Direct Insult Recall (C2)',
            body: '2,928 / 3,000 exact catches (97.6% recall) with zero slips into the physical threat tier.',
          },
          {
            accent: '#FB923C',
            kicker: 'F1 & Speed Gap',
            body: '+13.9 Macro F1 over mBERT while dropping latency from 92 ms down to 0.53 ms. Not even close.',
          },
        ].map((card) => (
          <div
            key={card.kicker}
            className="prism-glass relative overflow-hidden rounded-2xl px-4 py-3.5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{ backgroundColor: card.accent }}
            />
            <p
              className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: card.accent }}
            >
              {card.kicker}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--stage-ink)]">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

import React from 'react';
import { RotateCcw } from 'lucide-react';

interface SlideConclusionProps {
  onJump: (index: number) => void;
}

const FINAL_KPIS = [
  { label: 'Macro F1 Score', value: '95.1%', accent: '#F472B6', sub: 'ROC-AUC 0.988' },
  { label: 'Harassment Recall', value: '97.6%', accent: '#FB7185', sub: 'N = 12,000 Balanced' },
  { label: 'Edge Latency', value: '0.53 ms', accent: '#FB923C', sub: '3,199 Memory Features' },
  { label: 'Aligned Corpus', value: '120,000+', accent: '#FBBF24', sub: 'S-PRISM + 93.4K Ext.' },
];

export const SlideConclusion: React.FC<SlideConclusionProps> = ({ onJump }) => {
  return (
    <div className="relative flex min-h-full w-full flex-col justify-center overflow-hidden px-6 py-6 sm:px-10">
      {/* Open Stage over Centered Calm 3D Intelligence Core */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col justify-center">
        {/* Top Finale Statement */}
        <div className="agr-fade flex flex-col justify-between gap-4 border-b border-[var(--stage-rule)] pb-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.26em] text-[#FB7185]">
              Status: Online · 17 · Final Receipts &amp; Credits · SENTINAL 2026
            </p>
            <h2 className="font-display blend-text mt-1.5 text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[0.95] tracking-[-0.03em]">
              Cleaner Indian livestreams, zero overthinking
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onJump(0)}
            className="core-cta self-start px-6 py-2.5 text-xs whitespace-nowrap shrink-0 md:self-end"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Run It Back</span>
          </button>
        </div>

        {/* 4 Hairline Obsidian KPI Metrics */}
        <div className="agr-fade delay-1 mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {FINAL_KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="prism-glass relative overflow-hidden rounded-2xl p-4.5"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ backgroundColor: kpi.accent }}
              />
              <p
                className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: kpi.accent }}
              >
                {kpi.label}
              </p>
              <p className="font-display mt-1 text-3xl sm:text-4xl font-bold leading-none tabular-nums text-[var(--stage-ink-strong)]">
                {kpi.value}
              </p>
              <p className="font-mono-code mt-2 text-[11px] text-[var(--stage-ink-muted)]">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Academic Credits Colophon */}
        <div className="agr-fade delay-2 mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="prism-glass rounded-2xl border-[#EC4899]/45 p-5">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F472B6]">
              Faculty Mentor &amp; Guide
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-bold uppercase tracking-tight text-[var(--stage-ink-strong)]">
              Ms. Nisha Malhotra
            </h3>
            <p className="mt-1 text-xs text-[var(--stage-ink-muted)]">
              Department of Information Technology · Research Supervision &amp; Evaluation
            </p>
          </div>

          <div className="prism-glass rounded-2xl p-5">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FB7185]">
              Builder 01 · Architecture &amp; ML
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-bold uppercase tracking-tight text-[var(--stage-ink-strong)]">
              Anubhav Raj Mani
            </h3>
            <p className="font-mono-code mt-1 text-xs text-[var(--stage-ink-muted)]">
              09211503123 · IT-2 (AIML)
            </p>
          </div>

          <div className="prism-glass rounded-2xl p-5">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FB923C]">
              Builder 02 · Engineering &amp; Validation
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-bold uppercase tracking-tight text-[var(--stage-ink-strong)]">
              Satyam Ranjan
            </h3>
            <p className="font-mono-code mt-1 text-xs text-[var(--stage-ink-muted)]">
              0981503123 · IT-2
            </p>
          </div>
        </div>

        {/* Quick Defense Navigation Strip */}
        <div className="agr-fade delay-3 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--stage-rule)] pt-4">
          <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
            Jump Back To:
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Corpus (05)', target: 4 },
              { label: '7-Model ROC (10)', target: 9 },
              { label: 'Confusion Matrix (11)', target: 10 },
              { label: 'Live Sandbox (12)', target: 11 },
              { label: 'XAI Math (13)', target: 12 },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => onJump(btn.target)}
                className="rounded-full border border-[var(--stage-rule-strong)] bg-[var(--stage-surface-alt)] px-3.5 py-1.5 font-mono-code text-[11px] font-semibold text-[var(--stage-ink-strong)] transition-colors hover:border-[#FB7185] hover:bg-gradient-to-r hover:from-[#EC4899] hover:to-[#F97316] hover:text-white cursor-pointer whitespace-nowrap"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

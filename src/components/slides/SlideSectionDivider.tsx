import React from 'react';
import { ArrowRight } from 'lucide-react';

interface DividerMetric {
  label: string;
  value: string;
  color: string;
}

interface SlideSectionDividerProps {
  folio: string;
  actLabel: string;
  headline: string;
  annotation: string;
  metrics: DividerMetric[];
  onContinue: () => void;
}

export const SlideSectionDivider: React.FC<SlideSectionDividerProps> = ({
  folio,
  actLabel,
  headline,
  annotation,
  metrics,
  onContinue,
}) => {
  return (
    <div className="relative flex min-h-full w-full flex-col justify-center overflow-hidden px-6 py-8 sm:px-10">
      {/* Open Stage over Live Centered 3D Intelligence Core */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1340px] flex-col justify-between gap-10">
        {/* Main Monumental Difference-Blend Phase Statement */}
        <div className="max-w-4xl">
          <p className="agr-fade font-mono-code text-xs font-semibold uppercase tracking-[0.26em] text-[#FB923C]">
            Folio {folio} · {actLabel}
          </p>

          <h2 className="agr-fade delay-1 font-display blend-text mt-3 text-4xl sm:text-6xl lg:text-[68px] font-bold uppercase leading-[0.94] tracking-[-0.03em]">
            {headline}
          </h2>

          <p className="agr-fade delay-2 mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--stage-ink)]/95 [text-shadow:0_2px_16px_rgba(9,4,10,0.92)]">
            {annotation}
          </p>

          <div className="agr-fade delay-3 mt-7">
            <button
              type="button"
              onClick={onContinue}
              className="core-cta px-7 py-3 text-xs"
            >
              <span>Keep Going</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom Hairline Obsidian Metric Strip (Zero backdrop-blur) */}
        <div className="agr-fade delay-3 grid grid-cols-1 gap-4 border-t border-[var(--stage-rule)] pt-6 sm:grid-cols-3">
          {metrics.map((item) => (
            <div
              key={item.label}
              className="prism-glass flex flex-col justify-between rounded-2xl px-5 py-4"
            >
              <span className="font-mono-code text-[10px] uppercase tracking-[0.18em] text-[var(--stage-ink-muted)]">
                {item.label}
              </span>
              <span
                className="font-display mt-1.5 text-3xl sm:text-4xl font-bold uppercase leading-none tabular-nums"
                style={{ color: item.color }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

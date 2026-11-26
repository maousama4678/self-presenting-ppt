import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useOrbSync } from '../../context/OrbSyncContext';

const BREAKTHROUGHS = [
  {
    id: '01',
    accent: '#F472B6',
    metric: 'O(L) Single Pass',
    title: 'X-Ray Leetspeak Decoder',
    summary:
      'Flattens sneaky swaps ("3 → e", "4 → a", "0 → o", "* → a/i"), invisible chars, and stretched vowels before scoring. Nobody’s sneaking past.',
    input: 'Chup kr b3w4k00f, tu ek gh*tiyaaa l0s3r hai',
    stage: 'Aho-Corasick Fold + Phonetic Collapse',
    output: 'chup kr bewakoof tu ek ghatiya loser hai',
  },
  {
    id: '02',
    accent: '#FB7185',
    metric: '0.53 ms Edge',
    title: '3,199 Cache-Resident Vectors',
    summary:
      'Packs word unigrams, compound bigrams, char 3–5 grams, and Hindi phonetics straight into L2 cache. Zero GPU, zero drama.',
    input: '3,199 TF-IDF Subword + Phonetic Features',
    stage: 'Platt-Calibrated Linear SVM Margin',
    output: 'P(Toxic) = 0.981 · Class C2 · 0.53 ms',
  },
  {
    id: '03',
    accent: '#FB923C',
    metric: '84% Fewer False Bans',
    title: 'Banter vs. Beef Gate',
    summary:
      'Knows "pagal bro op clutch haha" is just hype, not hate. Built on pluralistic S-PRISM pairs so regular viewers stop catching strays.',
    input: 'Arre pagal bro kya op clutch maara haha!',
    stage: 'Affectionate Anchor Attenuation (bro · haha)',
    output: 'Attenuated +0.48 → +0.08 · C0 Chill Hype',
  },
  {
    id: '04',
    accent: '#FBBF24',
    metric: 'Exact Span Offsets',
    title: 'Warden Span Redaction',
    summary:
      'Blanks out strictly the toxic slice [start, end] using Integrated Gradients instead of silently nuking the entire chat message.',
    input: 'Tu ek ghatiya l0s3r hai yaar',
    stage: 'IG Attribution Threshold > 0.65',
    output: 'Tu ek ******* ***** hai yaar',
  },
];

export const SlideBreakthroughs: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 5) {
      setActiveIdx(activeBeatIndex % BREAKTHROUGHS.length);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const current = BREAKTHROUGHS[activeIdx];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            06 · Four Core Upgrades · How It Actually Works
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Four moves vanilla transformers can’t pull off
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
          Tap any card to watch raw chat → clean verdict
        </span>
      </div>

      {/* 4 Sleek Interactive Hairline Selector Tabs */}
      <div className="agr-fade delay-1 mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BREAKTHROUGHS.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              style={active ? { borderColor: item.accent } : undefined}
              className={`prism-glass relative flex flex-col justify-between overflow-hidden rounded-2xl p-4.5 text-left transition-all duration-200 cursor-pointer ${
                active ? '-translate-y-0.5' : 'opacity-78 hover:opacity-100'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ backgroundColor: item.accent, opacity: active ? 1 : 0.25 }}
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono-code text-xs font-semibold"
                  style={{ color: item.accent }}
                >
                  {item.id}
                </span>
                <span className="font-mono-code text-[10px] uppercase tracking-[0.1em] text-[var(--stage-ink-muted)]">
                  {item.metric}
                </span>
              </div>
              <h3 className="font-display mt-3 text-lg sm:text-xl font-bold uppercase leading-snug text-[var(--stage-ink-strong)]">
                {item.title}
              </h3>
            </button>
          );
        })}
      </div>

      {/* Interactive Visual Signal Transformation Stage */}
      <div className="agr-fade delay-2 prism-glass mt-5 rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-4 md:flex-row md:items-center">
          <div>
            <p
              className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: current.accent }}
            >
              Upgrade {current.id} · {current.metric}
            </p>
            <p className="mt-1.5 max-w-3xl text-sm sm:text-base leading-relaxed text-[var(--stage-ink)]">
              {current.summary}
            </p>
          </div>
        </div>

        {/* 3-Stage Luminous Flow Pipeline */}
        <div className="mt-5 grid grid-cols-1 items-center gap-4 lg:grid-cols-11">
          <div className="rounded-2xl border border-[var(--stage-rule)] bg-[var(--stage-surface-alt)] p-4 lg:col-span-4">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.16em] text-[var(--stage-ink-muted)]">
              01 · Raw Chat
            </p>
            <p className="font-mono-code mt-2 text-xs sm:text-sm font-semibold text-[var(--stage-ink-strong)]">
              {current.input}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-1.5 py-1 text-center lg:col-span-3">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-code text-[10px] font-semibold uppercase tracking-[0.1em]"
              style={{
                borderColor: `${current.accent}66`,
                color: current.accent,
              }}
            >
              <span>{current.stage}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </div>
          </div>

          <div
            className="rounded-2xl border p-4 lg:col-span-4"
            style={{
              borderColor: `${current.accent}55`,
              background: `linear-gradient(135deg, ${current.accent}1E 0%, rgba(20, 8, 17, 0.42) 100%)`,
            }}
          >
            <p
              className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: current.accent }}
            >
              02 · SENTINAL Call
            </p>
            <p className="font-mono-code mt-2 text-xs sm:text-sm font-semibold text-[var(--stage-ink-strong)]">
              {current.output}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';

interface XaiCase {
  id: string;
  label: string;
  verdict: string;
  accent: string;
  tokens: { text: string; canonical?: string; weight: number; grad: string; textHex: string }[];
  explanation: string;
}

const XAI_CASES: XaiCase[] = [
  {
    id: 'leet',
    label: '01 · Leetspeak Insult',
    verdict: 'C2: Direct Insult (98% Sure)',
    accent: '#F472B6',
    tokens: [
      { text: 'Chup', weight: 0.24, grad: 'linear-gradient(90deg, #FBBF24, #FB923C)', textHex: '#FDBA74' },
      { text: 'kr', weight: 0.04, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'b3w4k00f,', canonical: 'bewakoof', weight: 0.95, grad: 'linear-gradient(90deg, #EC4899, #F97316)', textHex: '#F472B6' },
      { text: 'tu', weight: 0.06, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'ghatiya', canonical: 'घटिया', weight: 0.89, grad: 'linear-gradient(90deg, #FB7185, #FB923C)', textHex: '#FB923C' },
      { text: 'l0s3r', canonical: 'loser', weight: 0.96, grad: 'linear-gradient(90deg, #F43F5E, #F97316)', textHex: '#FB7185' },
    ],
    explanation:
      'Integrated Gradients pins down the exact toxic words ("b3w4k00f", "ghatiya", "l0s3r") and leaves normal pronouns untouched for clean masking.',
  },
  {
    id: 'threat',
    label: '02 · Real Threat',
    verdict: 'C3: Priority #0 Lock (99%)',
    accent: '#F43F5E',
    tokens: [
      { text: 'Bahar', canonical: 'बाहर', weight: 0.89, grad: 'linear-gradient(90deg, #F97316, #F43F5E)', textHex: '#FB7185' },
      { text: 'mil', weight: 0.34, grad: 'linear-gradient(90deg, #FBBF24, #FB923C)', textHex: '#FDBA74' },
      { text: 'batata', canonical: 'बताता', weight: 0.82, grad: 'linear-gradient(90deg, #EC4899, #F43F5E)', textHex: '#FB7185' },
      { text: 'khair', canonical: 'खैर', weight: 0.88, grad: 'linear-gradient(90deg, #F472B6, #F43F5E)', textHex: '#FB7185' },
      { text: 'nahi', canonical: 'नहीं', weight: 0.84, grad: 'linear-gradient(90deg, #FB7185, #F43F5E)', textHex: '#FB7185' },
    ],
    explanation:
      'Bigram path attribution spots multi-word threats ("bahar mil ... khair nahi") immediately and locks them into Priority #0.',
  },
  {
    id: 'banter',
    label: '03 · Chill Banter',
    verdict: 'C0: Just Banter (4%)',
    accent: '#FBBF24',
    tokens: [
      { text: 'Arre', weight: 0.03, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'pagal', canonical: 'attenuated', weight: 0.08, grad: 'linear-gradient(90deg, #F472B6, #FB923C)', textHex: '#FDBA74' },
      { text: 'bro', weight: 0.02, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'haha,', weight: 0.02, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'chill', weight: 0.02, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
      { text: 'yaar!', weight: 0.02, grad: 'linear-gradient(90deg, #FDBA74, #FBBF24)', textHex: '#FBBF24' },
    ],
    explanation:
      'Friendly cues ("bro", "haha", "yaar") pull "pagal" down from +0.48 to +0.08 so chat hype stays untouched.',
  },
];

export const SlideXAI: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('leet');
  const active = XAI_CASES.find((c) => c.id === selectedId) ?? XAI_CASES[0];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            13 · Explainable AI (XAI) · Show The Math
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Integrated Gradients: zero black-box vibes
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {XAI_CASES.map((item) => {
            const isSel = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                style={
                  isSel
                    ? { backgroundColor: item.accent, color: '#09040A', borderColor: item.accent }
                    : undefined
                }
                className={`rounded-full border px-3.5 py-1.5 font-mono-code text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isSel
                    ? ''
                    : 'border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#FB7185]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Axiomatic Path-Integral Equation Atelier (Zero backdrop-blur) */}
        <div className="agr-fade delay-1 flex flex-col justify-between rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-5 text-white shadow-2xl lg:col-span-5">
          <div>
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FB923C]">
              Sundararajan Path-Integral Formulation
            </p>
            <div className="mt-4 rounded-2xl border border-[#FB7185]/35 bg-[#EC4899]/[0.07] p-5 text-center">
              <p className="font-mono-code text-lg sm:text-xl font-medium text-white">
                IG<sub>i</sub>(x) = (x<sub>i</sub> − x′<sub>i</sub>) × ∫<sub>0</sub><sup>1</sup>{' '}
                (∂F(x′ + α(x − x′)) / ∂x<sub>i</sub>) dα
              </p>
            </div>

            <div className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#E9CDD7]">
              <p>
                <strong className="text-[#F472B6]">Completeness Axiom:</strong> Token scores add up
                to F(x) − F(x′) on the dot.
              </p>
              <p>
                <strong className="text-[#FB923C]">Baseline x′:</strong> Neutral zero-token
                chat embedding vector.
              </p>
              <p>
                <strong className="text-[#FBBF24]">Riemann Steps:</strong> m = 50 steps giving exact
                character spans [start, end].
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-pink-200/15 bg-white/[0.04] px-4 py-3 font-mono-code text-xs text-white">
            Verdict: <strong style={{ color: active.accent }}>{active.verdict}</strong>
          </div>
        </div>

        {/* Right: Gradient Attribution Bars (Zero backdrop-blur) */}
        <div className="agr-fade delay-2 flex flex-col justify-between rounded-3xl border border-pink-200/15 bg-[#140811]/92 p-5 text-white shadow-2xl lg:col-span-7">
          <div>
            <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.15em] text-[#FB923C]">
              Token-Level Attribution Magnitude (<span className="normal-case">α</span> ∈ [0, 1])
            </p>

            <div className="mt-4 space-y-3">
              {active.tokens.map((tok, i) => (
                <div key={`${tok.text}-${i}`} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono-code text-xs">
                    <span className="font-semibold text-white">
                      {tok.text}
                      {tok.canonical && (
                        <span className="ml-2 text-[#FB7185]">({tok.canonical})</span>
                      )}
                    </span>
                    <span className="font-bold tabular-nums" style={{ color: tok.textHex }}>
                      +{tok.weight.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-pink-200/12">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(6, Math.round(tok.weight * 100))}%`,
                        background: tok.grad,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 border-t border-pink-200/15 pt-3.5 text-xs sm:text-sm leading-relaxed text-[#E9CDD7]">
            {active.explanation}
          </p>
        </div>
      </div>
    </div>
  );
};

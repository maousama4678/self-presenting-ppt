import React, { useState } from 'react';

interface PipelineStage {
  id: string;
  label: string;
  ms: string;
  accent: string;
  lines: [number, number];
  note: string;
}

const STAGES: PipelineStage[] = [
  {
    id: 'xray',
    label: '01 · X-Ray Decode',
    ms: '0.09 ms',
    accent: '#F472B6',
    lines: [3, 5],
    note: 'Drops zero-width junk, flips leetspeak (3→e, 4→a, 0→o), and squashes stretched vowels in O(L).',
  },
  {
    id: 'vec',
    label: '02 · 3,199 Vectors',
    ms: '0.21 ms',
    accent: '#FB7185',
    lines: [6, 8],
    note: 'Maps clean Hinglish tokens onto 3,199 L2-cache features without ever touching a GPU.',
  },
  {
    id: 'svm',
    label: '03 · Calibrated Gate',
    ms: '0.23 ms',
    accent: '#FB923C',
    lines: [9, 13],
    note: 'Scores Platt-calibrated odds; handles 91%+ locally and only hands 0.40–0.65 grey-area sarcasm to Gemini 3.8 Flash.',
  },
];

const CODE_LINES = [
  'def sentinal_edge_infer(raw_comment: str) -> dict:',
  '    """Deterministic 0.53 ms Hinglish moderation kernel."""',
  '    # Stage 01 · X-Ray Homoglyph & Leetspeak Folding (0.09 ms)',
  '    cleaned = fold_leetspeak(strip_zero_width(raw_comment.lower()))',
  '    canonical = collapse_vowels(bk_tree_phonetic_map(cleaned))',
  '    # Stage 02 · Memory-Resident 3,199 Feature Projection (0.21 ms)',
  '    sparse_vec = aho_corasick_vectorizer.transform(canonical)',
  '    banter_damp = compute_affection_attenuation(canonical)',
  '    # Stage 03 · Platt-Calibrated Linear SVM & Hybrid Gate (0.23 ms)',
  '    probs = calibrated_svm.predict_proba(sparse_vec)[0]',
  '    p_toxic = float(max(0.0, (1.0 - probs[0]) - banter_damp))',
  '    tier = "GEMINI_3_8_FLASH" if 0.40 <= p_toxic <= 0.65 else "LOCAL_EDGE"',
  '    return {"class": argmax(probs), "p_toxic": round(p_toxic, 4), "tier": tier}',
];

export const SlideCodeIDE: React.FC = () => {
  const [stageIdx, setStageIdx] = useState<number>(0);
  const current = STAGES[stageIdx];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            08 · The Edge Kernel · Zero-Bloat Python
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Zero-bloat 0.53 ms inference, line by line
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageIdx(idx)}
                style={
                  active
                    ? { backgroundColor: st.accent, color: '#09040A', borderColor: st.accent }
                    : undefined
                }
                className={`rounded-full border px-3.5 py-1.5 font-mono-code text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? ''
                    : 'border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#FB7185]'
                }`}
              >
                {st.label} · {st.ms}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split: Obsidian Code Sheet (Zero backdrop-blur) + Latency Budget Breakdown */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div
          data-scrollable="true"
          className="agr-fade delay-1 overflow-x-auto rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-5 text-white shadow-2xl lg:col-span-8"
        >
          <div className="mb-3 flex items-center justify-between border-b border-pink-200/12 pb-2.5 font-mono-code text-[11px] text-[#C79FA9]">
            <span>sentinal_edge_kernel.py</span>
            <span style={{ color: current.accent }}>
              Active Trace: {current.label} ({current.ms})
            </span>
          </div>

          <pre className="font-mono-code m-0 text-xs sm:text-[13px] leading-7">
            {CODE_LINES.map((line, i) => {
              const lineNum = i + 1;
              const isHighlighted = lineNum >= current.lines[0] && lineNum <= current.lines[1];
              return (
                <div
                  key={lineNum}
                  style={
                    isHighlighted
                      ? { backgroundColor: `${current.accent}22` }
                      : undefined
                  }
                  className={`flex rounded-lg px-2.5 transition-colors ${
                    isHighlighted ? 'text-white' : 'text-[#C79FA9]/70'
                  }`}
                >
                  <span className="mr-4 w-5 shrink-0 select-none text-right text-[#9A7180]">
                    {lineNum}
                  </span>
                  <code className="whitespace-pre">{line}</code>
                </div>
              );
            })}
          </pre>
        </div>

        {/* Right: Timing Telemetry & Stage Explanation */}
        <div className="agr-fade delay-2 flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="prism-glass flex-1 rounded-3xl p-5">
            <p
              className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: current.accent }}
            >
              {current.label}
            </p>
            <p className="font-display mt-1 text-3xl sm:text-4xl font-bold text-[var(--stage-ink-strong)] tabular-nums">
              {current.ms}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--stage-ink)]">
              {current.note}
            </p>
          </div>

          {/* Cumulative Latency Budget Ribbon */}
          <div className="prism-glass rounded-3xl p-5">
            <div className="flex items-center justify-between font-mono-code text-xs">
              <span className="text-[var(--stage-ink-muted)]">Total Edge Speed</span>
              <strong className="text-[var(--stage-ink-strong)] tabular-nums">0.53 ms</strong>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[var(--stage-rule)]">
              <div style={{ width: '17%', backgroundColor: '#F472B6' }} title="0.09 ms X-Ray" />
              <div style={{ width: '40%', backgroundColor: '#FB7185' }} title="0.21 ms Vectors" />
              <div style={{ width: '43%', backgroundColor: '#FB923C' }} title="0.23 ms SVM" />
            </div>
            <p className="font-mono-code mt-2.5 text-[11px] text-[var(--stage-ink-muted)]">
              173× faster than vanilla mBERT (92 ms) on a basic single-core CPU. Light work.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

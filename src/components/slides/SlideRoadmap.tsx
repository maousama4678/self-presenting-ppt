import React, { useEffect, useState } from 'react';
import { useOrbSync } from '../../context/OrbSyncContext';

const MILESTONES = [
  {
    quarter: 'Q2 2026',
    status: 'Live',
    accent: '#EC4899',
    title: 'WebAssembly Edge SDK',
    summary:
      'Browser-native 0.53 ms YouTube Live & Twitch extension. Runs right in the tab, zero GPU needed.',
    deliverable: '1.8 MB WASM bundle · Open telemetry logs',
  },
  {
    quarter: 'Q3 2026',
    status: 'Cooking',
    accent: '#FB7185',
    title: 'Pan-Indic Code-Mix Pack',
    summary:
      'Bringing phonetic BK-Trees and banter gates to Tanglish, Benglish, and Marathi-English chats.',
    deliverable: '12 Indic language pairs · Zero-overlap eval',
  },
  {
    quarter: 'Q4 2026',
    status: 'R&D',
    accent: '#FB923C',
    title: 'Voice Superchat & Sticker OCR',
    summary:
      'Live speech-to-Hinglish scoring for audio superchats plus OCR catching slurs hidden inside stickers.',
    deliverable: 'Sub-120 ms streaming ASR + OCR Warden queue',
  },
  {
    quarter: 'Q1 2027',
    status: 'Next Up',
    accent: '#FBBF24',
    title: 'Federated S-PRISM v2',
    summary:
      'On-device learning from creator overrides so regional slang stays fresh without ever uploading viewer PII.',
    deliverable: 'Differential privacy ε ≤ 1.5 · Open benchmark',
  },
];

export const SlideRoadmap: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 15) {
      setSelectedIdx(activeBeatIndex % MILESTONES.length);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const active = MILESTONES[selectedIdx];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            16 · What’s Next · 2026–2027 Roadmap
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            From Hinglish chat to Pan-Indic everything
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)]">
          Tap any drop along the timeline
        </span>
      </div>

      {/* Horizontal Pink-to-Orange Sunset Timeline Track */}
      <div className="agr-fade delay-1 relative mt-7">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-8 right-8 top-6 h-[2px]"
          style={{
            background: 'linear-gradient(90deg, #EC4899 0%, #FB7185 35%, #FB923C 70%, #FBBF24 100%)',
          }}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MILESTONES.map((ms, idx) => {
            const isSel = idx === selectedIdx;
            return (
              <button
                key={ms.quarter}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={isSel ? { borderColor: ms.accent } : undefined}
                className={`prism-glass relative flex flex-col justify-between rounded-2xl p-5 pt-7 text-left transition-all duration-200 cursor-pointer ${
                  isSel ? '-translate-y-1 shadow-lg' : 'opacity-82 hover:opacity-100'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: ms.accent }}
                  className="mb-3 inline-block h-3 w-3 rounded-full ring-4 ring-[var(--stage-bg)]"
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-code text-xs font-semibold"
                    style={{ color: ms.accent }}
                  >
                    {ms.quarter}
                  </span>
                  <span className="font-mono-code text-[10px] uppercase tracking-[0.12em] text-[var(--stage-ink-muted)]">
                    {ms.status}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold uppercase leading-snug text-[var(--stage-ink-strong)]">
                  {ms.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--stage-ink-muted)]">
                  {ms.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Milestone Focus Panel */}
      <div className="agr-fade delay-2 prism-glass mt-5 flex flex-col justify-between gap-3 rounded-2xl px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <p
            className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: active.accent }}
          >
            Selected Milestone · {active.quarter} ({active.status})
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--stage-ink-strong)]">
            {active.title} — {active.deliverable}
          </p>
        </div>
        <span className="font-mono-code text-xs text-[var(--stage-ink-muted)] whitespace-nowrap">
          SENTINAL 2026–2027 Track
        </span>
      </div>
    </div>
  );
};

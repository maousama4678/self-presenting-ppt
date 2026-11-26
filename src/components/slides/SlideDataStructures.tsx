import React, { useEffect, useState } from 'react';
import { useOrbSync } from '../../context/OrbSyncContext';

interface StructureSpec {
  id: 'trie' | 'bktree' | 'graph';
  label: string;
  accent: string;
  complexity: string;
  memory: string;
  summary: string;
  guarantee: string;
}

const STRUCTURES: StructureSpec[] = [
  {
    id: 'trie',
    label: '01 · Aho-Corasick Trie',
    accent: '#F472B6',
    complexity: 'O(L + z) Single Pass',
    memory: '1.8 MB Automaton',
    summary:
      'Scans all 3,199 Hinglish stems, bigrams, and char 3-grams in one clean pass. Zero regex backtracking.',
    guarantee: 'Won’t choke even on 500-char spam walls.',
  },
  {
    id: 'bktree',
    label: '02 · Phonetic BK-Tree',
    accent: '#FB923C',
    complexity: 'O(log V) Metric Search',
    memory: '640 KB Compact Index',
    summary:
      'Clusters Romanized Hindi by Levenshtein distance (d ≤ 2) so "gatiya", "ghatiyaa", and "ghatiy@" all snap to one root automatically.',
    guarantee: 'No hand-maintaining 40+ spelling variants ever again.',
  },
  {
    id: 'graph',
    label: '03 · Sliding Temporal Graph',
    accent: '#FBBF24',
    complexity: 'O(1) Ring Update',
    memory: '128 KB / Channel',
    summary:
      'Watches rolling 60-second burst velocity and copy-pasta spam to lock down 12× raid brigades before chat turns unreadable.',
    guarantee: 'Fixed O(W) window keeps RAM flat across 8-hour streams.',
  },
];

const BEAT_TO_STRUCTURE: Array<'trie' | 'bktree' | 'graph'> = ['trie', 'bktree', 'graph'];

export const SlideDataStructures: React.FC = () => {
  const [activeId, setActiveId] = useState<'trie' | 'bktree' | 'graph'>('trie');
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 6) {
      setActiveId(BEAT_TO_STRUCTURE[activeBeatIndex % BEAT_TO_STRUCTURE.length]);
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  const current = STRUCTURES.find((s) => s.id === activeId) ?? STRUCTURES[0];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            07 · Under The Hood · Zero-Guesswork Data Structures
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Three structures making 0.53 ms look easy
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {STRUCTURES.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                style={
                  isActive
                    ? { backgroundColor: item.accent, color: '#09040A', borderColor: item.accent }
                    : undefined
                }
                className={`rounded-full border px-3.5 py-1.5 font-mono-code text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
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

      {/* Main Split: Complexity Monograph + Animated Interactive SVG Topology */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="agr-fade delay-1 prism-glass flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div>
            <p
              className="font-mono-code text-xs font-semibold uppercase tracking-[0.16em]"
              style={{ color: current.accent }}
            >
              {current.label}
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--stage-ink)]">
              {current.summary}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[var(--stage-rule)] py-4">
            <div>
              <p className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--stage-ink-muted)]">
                Time Bound
              </p>
              <p
                className="font-mono-code mt-1 text-sm font-semibold"
                style={{ color: current.accent }}
              >
                {current.complexity}
              </p>
            </div>
            <div>
              <p className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--stage-ink-muted)]">
                Memory Footprint
              </p>
              <p className="font-mono-code mt-1 text-sm font-semibold text-[var(--stage-ink-strong)]">
                {current.memory}
              </p>
            </div>
          </div>

          <p className="mt-4 font-mono-code text-xs leading-relaxed text-[var(--stage-ink-muted)]">
            Why it holds: {current.guarantee}
          </p>
        </div>

        {/* Right: Bespoke Animated Algorithmic SVG Topology Canvas (Zero backdrop-blur) */}
        <div className="agr-fade delay-2 flex flex-col justify-between rounded-3xl border border-pink-200/15 bg-[#140811]/94 p-5 text-white shadow-2xl lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[#C79FA9]">
              Interactive Topology · {current.label}
            </span>
            <span
              className="font-mono-code text-[11px] font-semibold"
              style={{ color: current.accent }}
            >
              Deterministic State Graph
            </span>
          </div>

          <div className="mt-3 flex flex-1 items-center justify-center">
            {activeId === 'trie' && (
              <svg viewBox="0 0 580 250" className="h-56 w-full" aria-label="Aho-Corasick Trie prefix and fail-link topology">
                <defs>
                  <linearGradient id="trieGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#FB923C" />
                  </linearGradient>
                </defs>
                <path d="M 65 125 L 180 72 L 315 72 L 455 72" fill="none" stroke="url(#trieGrad)" strokeWidth="2.5" className="prism-flow-line" />
                <path d="M 65 125 L 180 178 L 315 178 L 455 178" fill="none" stroke="#FB7185" strokeWidth="2" opacity="0.72" />
                <path d="M 315 72 Q 360 125 315 178" fill="none" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="5 5" />
                <text x="362" y="130" fill="#FBBF24" fontFamily="IBM Plex Mono" fontSize="10">fail-link</text>
                {[
                  { x: 65, y: 125, t: 'ROOT', sub: 'start', c: '#F472B6' },
                  { x: 180, y: 72, t: 'b→e→w', sub: 'prefix', c: '#EC4899' },
                  { x: 315, y: 72, t: 'a→k→o', sub: 'stem', c: '#FB923C' },
                  { x: 455, y: 72, t: 'EMIT C2', sub: '+0.95', c: '#F43F5E' },
                  { x: 180, y: 178, t: 'g→h→a', sub: 'prefix', c: '#FB7185' },
                  { x: 315, y: 178, t: 't→i→y', sub: 'stem', c: '#FF6B4A' },
                  { x: 455, y: 178, t: 'EMIT C2', sub: '+0.89', c: '#FBBF24' },
                ].map((n) => (
                  <g key={`${n.x}-${n.y}`}>
                    <rect x={n.x - 42} y={n.y - 22} width="84" height="44" rx="12" fill="#210D1B" stroke={n.c} strokeWidth="1.5" />
                    <text x={n.x} y={n.y - 2} textAnchor="middle" fill="#FFFFFF" fontFamily="IBM Plex Mono" fontSize="11" fontWeight="600">{n.t}</text>
                    <text x={n.x} y={n.y + 13} textAnchor="middle" fill={n.c} fontFamily="IBM Plex Mono" fontSize="9">{n.sub}</text>
                  </g>
                ))}
              </svg>
            )}

            {activeId === 'bktree' && (
              <svg viewBox="0 0 580 250" className="h-56 w-full" aria-label="Phonetic BK-Tree metric distance rings">
                <circle cx="290" cy="125" r="98" fill="none" stroke="rgba(244, 114, 182, 0.25)" strokeDasharray="4 4" />
                <circle cx="290" cy="125" r="56" fill="none" stroke="rgba(251, 146, 60, 0.36)" />
                <line x1="290" y1="125" x2="155" y2="75" stroke="#F472B6" strokeWidth="1.8" className="prism-flow-line" />
                <line x1="290" y1="125" x2="430" y2="75" stroke="#FB7185" strokeWidth="1.8" className="prism-flow-line" />
                <line x1="290" y1="125" x2="435" y2="185" stroke="#FB923C" strokeWidth="1.8" strokeDasharray="4 4" />
                <line x1="290" y1="125" x2="150" y2="185" stroke="#FBBF24" strokeWidth="1.8" />
                {[
                  { x: 290, y: 125, t: 'GHATIYA', sub: 'root d=0', c: '#FB923C' },
                  { x: 155, y: 75, t: 'GATIYA', sub: 'd = 1', c: '#F472B6' },
                  { x: 430, y: 75, t: 'GHATIYAA', sub: 'd = 1', c: '#FB7185' },
                  { x: 150, y: 185, t: 'GHATIY@', sub: 'd = 1', c: '#FBBF24' },
                  { x: 435, y: 185, t: 'GHATIA', sub: 'd = 2', c: '#F97316' },
                ].map((n) => (
                  <g key={n.t}>
                    <rect x={n.x - 48} y={n.y - 20} width="96" height="40" rx="12" fill="#210D1B" stroke={n.c} strokeWidth="1.5" />
                    <text x={n.x} y={n.y - 1} textAnchor="middle" fill="#FFFFFF" fontFamily="IBM Plex Mono" fontSize="11" fontWeight="600">{n.t}</text>
                    <text x={n.x} y={n.y + 12} textAnchor="middle" fill={n.c} fontFamily="IBM Plex Mono" fontSize="9">{n.sub}</text>
                  </g>
                ))}
              </svg>
            )}

            {activeId === 'graph' && (
              <svg viewBox="0 0 580 250" className="h-56 w-full" aria-label="Sliding 60-second temporal raid detection velocity graph">
                <defs>
                  <linearGradient id="raidArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FB7185" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#F97316" stopOpacity="0.03" />
                  </linearGradient>
                  <linearGradient id="raidStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#FB923C" />
                  </linearGradient>
                </defs>
                <line x1="45" y1="82" x2="545" y2="82" stroke="#FBBF24" strokeDasharray="5 5" strokeWidth="1.5" />
                <text x="410" y="74" fill="#FBBF24" fontFamily="IBM Plex Mono" fontSize="10">12× Raid Threshold</text>
                <path d="M 45 205 L 145 198 L 245 186 L 345 112 L 420 44 L 495 56 L 545 118 L 545 215 L 45 215 Z" fill="url(#raidArea)" />
                <path d="M 45 205 L 145 198 L 245 186 L 345 112 L 420 44 L 495 56 L 545 118" fill="none" stroke="url(#raidStroke)" strokeWidth="3" />
                {[
                  { x: 45, y: 205, l: 't=0s (4/s)' },
                  { x: 245, y: 186, l: 't=18s (19/s)' },
                  { x: 420, y: 44, l: 't=29s (48/s LOCK)' },
                ].map((pt) => (
                  <g key={pt.l}>
                    <circle cx={pt.x} cy={pt.y} r="5.5" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2" />
                    <text x={pt.x + 8} y={pt.y - 8} fill="#FFFFFF" fontFamily="IBM Plex Mono" fontSize="10">{pt.l}</text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

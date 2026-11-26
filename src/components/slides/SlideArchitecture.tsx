import React, { useEffect, useState } from 'react';
import { useOrbSync } from '../../context/OrbSyncContext';

type RouteMode = 'edge' | 'gemini';

export const SlideArchitecture: React.FC = () => {
  const [routeMode, setRouteMode] = useState<RouteMode>('edge');
  const { isVoiceActive, currentSlide, activeBeatIndex } = useOrbSync();

  useEffect(() => {
    if (isVoiceActive && currentSlide === 14) {
      setRouteMode(activeBeatIndex === 1 ? 'gemini' : 'edge');
    }
  }, [isVoiceActive, currentSlide, activeBeatIndex]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-5 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-3 border-b border-[var(--stage-rule)] pb-3.5 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            15 · Production Hybrid Setup · Two-Tier Flow
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            91%+ stays local. Gemini 3.8 handles the messy stuff.
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRouteMode('edge')}
            className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              routeMode === 'edge'
                ? 'bg-[#EC4899] text-white'
                : 'border border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#EC4899]'
            }`}
          >
            Tier 1 Local (0.53 ms)
          </button>
          <button
            type="button"
            onClick={() => setRouteMode('gemini')}
            className={`rounded-full px-4 py-1.5 font-mono-code text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              routeMode === 'gemini'
                ? 'bg-[#F97316] text-[#09040A]'
                : 'border border-[var(--stage-rule-strong)] text-[var(--stage-ink)] hover:border-[#F97316]'
            }`}
          >
            Tier 2 Gemini (0.40–0.65)
          </button>
        </div>
      </div>

      {/* Animated Luminous Hybrid Signal-Flow SVG Diagram (Zero backdrop-blur) */}
      <div className="agr-fade delay-1 mt-4 rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-4 sm:p-5 text-white shadow-2xl">
        <svg viewBox="0 0 960 156" className="h-32 sm:h-36 w-full" aria-label="Animated two-tier hybrid edge and Gemini 3.8 Flash architecture flow">
          <path
            d="M 190 78 L 280 78"
            fill="none"
            stroke="#F472B6"
            strokeWidth="2.5"
            className="prism-flow-line"
          />
          <path
            d="M 480 62 C 560 22, 660 22, 745 64"
            fill="none"
            stroke="#F472B6"
            strokeWidth={routeMode === 'edge' ? 3.5 : 1.5}
            opacity={routeMode === 'edge' ? 1 : 0.35}
            className={routeMode === 'edge' ? 'prism-flow-line' : ''}
          />
          <path
            d="M 480 94 C 520 124, 540 124, 565 124"
            fill="none"
            stroke="#FB923C"
            strokeWidth={routeMode === 'gemini' ? 3.5 : 1.5}
            opacity={routeMode === 'gemini' ? 1 : 0.35}
            className={routeMode === 'gemini' ? 'prism-flow-line' : ''}
          />
          <path
            d="M 715 124 C 735 124, 745 110, 755 96"
            fill="none"
            stroke="#FB923C"
            strokeWidth={routeMode === 'gemini' ? 3.5 : 1.5}
            opacity={routeMode === 'gemini' ? 1 : 0.35}
            className={routeMode === 'gemini' ? 'prism-flow-line' : ''}
          />

          <g>
            <rect x="16" y="42" width="174" height="72" rx="16" fill="#210D1B" stroke="rgba(244,114,182,0.48)" strokeWidth="1.5" />
            <text x="103" y="68" textAnchor="middle" fill="#F472B6" fontFamily="IBM Plex Mono" fontSize="10">INGRESS STREAM</text>
            <text x="103" y="90" textAnchor="middle" fill="#FFFFFF" fontFamily="Satoshi" fontSize="14" fontWeight="600">50+ msg/sec Chat</text>
          </g>

          <g>
            <rect x="280" y="34" width="200" height="88" rx="18" fill="#2A0F1F" stroke={routeMode === 'edge' ? '#EC4899' : 'rgba(255,214,228,0.22)'} strokeWidth="2" />
            <text x="380" y="60" textAnchor="middle" fill="#F472B6" fontFamily="IBM Plex Mono" fontSize="10">TIER 1 · 0.53 MS LOCAL</text>
            <text x="380" y="83" textAnchor="middle" fill="#FFFFFF" fontFamily="Clash Display" fontSize="15" fontWeight="600">SENTINAL Edge</text>
            <text x="380" y="103" textAnchor="middle" fill="#D5AAB8" fontFamily="IBM Plex Mono" fontSize="10">91%+ resolved @ $0</text>
          </g>

          <g>
            <rect x="565" y="92" width="150" height="56" rx="14" fill="#2A1214" stroke={routeMode === 'gemini' ? '#FB923C' : 'rgba(251,146,60,0.38)'} strokeWidth="1.8" />
            <text x="640" y="114" textAnchor="middle" fill="#FB923C" fontFamily="IBM Plex Mono" fontSize="9">TIER 2 · &lt;9% BAND</text>
            <text x="640" y="133" textAnchor="middle" fill="#FFFFFF" fontFamily="Satoshi" fontSize="13" fontWeight="600">Gemini 3.8 Flash</text>
          </g>

          <g>
            <rect x="748" y="38" width="196" height="80" rx="16" fill="#210D1B" stroke="#FBBF24" strokeWidth="1.8" />
            <text x="846" y="64" textAnchor="middle" fill="#FBBF24" fontFamily="IBM Plex Mono" fontSize="10">TIER 3 · GOVERNANCE</text>
            <text x="846" y="87" textAnchor="middle" fill="#FFFFFF" fontFamily="Clash Display" fontSize="15" fontWeight="600">Warden Mask &amp; Audit</text>
            <text x="846" y="105" textAnchor="middle" fill="#D5AAB8" fontFamily="IBM Plex Mono" fontSize="9">Zero Silent Shadowbans</text>
          </g>

          <text x="615" y="26" textAnchor="middle" fill="#F472B6" fontFamily="IBM Plex Mono" fontSize="10">91%+ Clear Confidence Fast-Path</text>
        </svg>
      </div>

      {/* 3 Clean Obsidian Tier Cards */}
      <div className="agr-fade delay-2 mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[
          {
            accent: '#F472B6',
            kicker: 'Tier 1 · Local Edge Engine',
            title: 'Fast Local Edge',
            body: 'Runs X-Ray decoding and scores 3,199 vectors in 0.53 ms right on the edge. $0 API bill.',
            stat: '91%+ of live chat',
          },
          {
            accent: '#FB923C',
            kicker: 'Tier 2 · Async Cloud Escalation',
            title: 'Gemini 3.8 Flash',
            body: 'Only wakes up for the 0.40–0.65 grey zone with 5-turn chat context to untangle layered sarcasm.',
            stat: '< 9% borderline lines',
          },
          {
            accent: '#FBBF24',
            kicker: 'Tier 3 · Creator Control',
            title: 'Warden Mask & Audit',
            body: 'Masks strictly the toxic slice on C1/C2, locks C3 threats instantly, and saves full XAI receipts.',
            stat: '97.6% harassment recall',
          },
        ].map((tier) => (
          <div
            key={tier.title}
            className="prism-glass relative flex flex-col justify-between overflow-hidden rounded-2xl p-5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{ backgroundColor: tier.accent }}
            />
            <div>
              <p
                className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: tier.accent }}
              >
                {tier.kicker}
              </p>
              <h3 className="font-display mt-1.5 text-xl font-bold uppercase text-[var(--stage-ink-strong)]">
                {tier.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--stage-ink-muted)]">
                {tier.body}
              </p>
            </div>
            <p className="mt-3 border-t border-[var(--stage-rule)] pt-2.5 font-mono-code text-xs font-semibold text-[var(--stage-ink-strong)]">
              {tier.stat}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

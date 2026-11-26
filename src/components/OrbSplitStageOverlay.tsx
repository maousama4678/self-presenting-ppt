import React from 'react';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import { OrbSlideScript } from '../utils/orbVoiceScripts';

interface OrbSplitStageOverlayProps {
  isOpen: boolean;
  isSpeaking: boolean;
  script: OrbSlideScript;
  activeBeatIndex: number;
  lightMode: boolean;
  onJumpToBeat: (beatIndex: number) => void;
  onClose: () => void;
  onNextSlide: () => void;
}

export const OrbSplitStageOverlay: React.FC<OrbSplitStageOverlayProps> = ({
  isOpen,
  isSpeaking,
  script,
  activeBeatIndex,
  lightMode,
  onJumpToBeat,
  onClose,
  onNextSlide,
}) => {
  if (!isOpen) return null;

  const panelBg = lightMode
    ? 'bg-[#FFFFFF]/95 border-[#9D174D]/14 text-[#1C0A12] shadow-[0_24px_56px_-22px_rgba(157,23,77,0.2)]'
    : 'bg-[#120610]/94 border-[#FFC6D4]/14 text-[#FFF8F6] shadow-[0_26px_64px_-22px_rgba(0,0,0,0.88)]';

  const mutedInk = lightMode ? 'text-[#7C4D5D]' : 'text-[#C29AA5]';
  const inactiveCard = lightMode
    ? 'bg-[#FFF5F2]/85 border-[#9D174D]/10 text-[#3B1A26] hover:border-[#DB2777]/35'
    : 'bg-[#1B0A16]/82 border-[#FFC6D4]/10 text-[#F5DEE4] hover:border-[#FB7185]/35';

  const activeBeat = script.beats[activeBeatIndex] ?? script.beats[0];
  const progressPct = Math.round(((activeBeatIndex + 1) / Math.max(1, script.beats.length)) * 100);

  return (
    <aside
      aria-label="Live PPT Beat Stage"
      data-testid="orb-split-stage"
      className="pointer-events-none fixed inset-x-0 top-[116px] bottom-[56px] z-30 flex items-center justify-end px-4 sm:px-8 lg:px-12"
    >
      <div
        className={`pointer-events-auto relative flex max-h-full w-full flex-col overflow-hidden rounded-[26px] border transition-all duration-300 lg:w-[54%] xl:w-[50%] ${panelBg}`}
      >
        {/* Animated Top Spectrum Progress Rail */}
        <div className="h-[3px] w-full bg-[#FB7185]/12">
          <div
            className="h-full bg-gradient-to-r from-[#EC4899] via-[#FB7185] to-[#F97316] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--stage-rule)] px-6 pt-5 pb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono-code text-[10px] uppercase tracking-[0.2em]">
              <Sparkles className="h-3 w-3 text-[#FB7185]" />
              <span className="prism-text-gradient font-semibold">
                SLIDE {script.folio} · LIVE PPT STAGE
              </span>
              <span className={mutedInk}>
                · SECTION {String(activeBeatIndex + 1).padStart(2, '0')}/
                {String(script.beats.length).padStart(2, '0')}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight sm:text-2xl">
              {script.headline}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit split stage view"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--stage-rule)] transition-colors cursor-pointer ${mutedInk} hover:border-[#FB7185]/45 hover:text-[#FB7185]`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Animated Slide Sections Stack */}
        <div
          data-scrollable="true"
          className="flex-1 space-y-2.5 overflow-y-auto px-6 py-4"
        >
          {script.beats.map((beat, idx) => {
            const isCurrent = idx === activeBeatIndex;
            const isPassed = idx < activeBeatIndex;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => onJumpToBeat(idx)}
                data-beat-index={idx}
                data-beat-active={isCurrent ? 'true' : 'false'}
                className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-350 cursor-pointer ${
                  isCurrent
                    ? lightMode
                      ? 'beat-active-card border-[#DB2777]/45 bg-gradient-to-r from-[#FFF0F5] via-[#FFF6F2] to-[#FFF7ED] shadow-[0_14px_30px_-14px_rgba(219,39,119,0.28)]'
                      : 'beat-active-card border-[#FB7185]/50 bg-gradient-to-r from-[#2A0E1E]/95 via-[#240D18]/95 to-[#2A130D]/92 shadow-[0_16px_34px_-14px_rgba(249,115,22,0.34)]'
                    : `${inactiveCard} ${isPassed ? 'opacity-72' : 'opacity-62 hover:opacity-95'}`
                }`}
              >
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="sunset-sheen pointer-events-none absolute inset-0"
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono-code text-[10px] font-semibold transition-transform duration-300"
                      style={{
                        background: isCurrent
                          ? `linear-gradient(135deg, ${beat.accent}, #F97316)`
                          : 'transparent',
                        color: isCurrent ? '#FFFFFF' : beat.accent,
                        border: isCurrent ? 'none' : `1px solid ${beat.accent}55`,
                        transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">
                      {beat.tag}
                    </span>
                  </div>

                  <span
                    className="shrink-0 font-mono-code text-[11px] font-semibold tabular-nums"
                    style={{ color: beat.accent }}
                  >
                    {beat.metric}
                  </span>
                </div>

                <div className="relative z-10 mt-2 pl-8">
                  <div className="font-display text-sm font-bold tracking-tight sm:text-base">
                    {beat.title}
                  </div>
                  <p
                    className={`mt-1 text-xs leading-relaxed transition-all duration-300 ${mutedInk} ${
                      isCurrent ? 'opacity-100' : 'line-clamp-1 opacity-75'
                    }`}
                  >
                    {beat.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Cue */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--stage-rule)] px-6 py-3.5">
          <div className={`min-w-0 truncate text-[11px] ${mutedInk}`}>
            {isSpeaking
              ? `Now spotlighting · ${activeBeat.tag}`
              : 'Tap any section above to jump the orb'}
          </div>
          <button
            type="button"
            onClick={onNextSlide}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F97316] px-3.5 py-1.5 font-mono-code text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-transform hover:scale-[1.03] cursor-pointer"
          >
            <span>Next Slide</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

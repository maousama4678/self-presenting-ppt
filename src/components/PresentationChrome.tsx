import React from 'react';
import {
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Mic,
  Minimize2,
  Moon,
  Sun,
} from 'lucide-react';
import { SlideTheme } from '../utils/slideThemes';
import {
  AGRUMEA_CHAPTERS,
  computeChromaticIndex,
} from '../utils/agrumeaMetrics';

interface PresentationChromeProps {
  currentSlide: number;
  totalSlides: number;
  theme: SlideTheme;
  creamMode: boolean;
  isFullscreen: boolean;
  soundEnabled: boolean;
  isVoiceActive: boolean;
  isSpeaking: boolean;
  isTalkOpen: boolean;
  isTalkListening: boolean;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  onOpenOverview: () => void;
  onToggleCreamMode: () => void;
  onToggleFullscreen: () => void;
  onToggleSound: () => void;
  onToggleOrbVoice: () => void;
  onToggleOrbTalk: () => void;
  onExportHtml: () => void;
}

export const PresentationChrome: React.FC<PresentationChromeProps> = ({
  currentSlide,
  totalSlides,
  theme,
  creamMode,
  isFullscreen,
  isVoiceActive,
  isSpeaking,
  isTalkOpen,
  isTalkListening,
  onPrev,
  onNext,
  onJump,
  onOpenOverview,
  onToggleCreamMode,
  onToggleFullscreen,
  onToggleOrbVoice,
  onToggleOrbTalk,
  onExportHtml,
}) => {
  const isLight = creamMode;
  const {
    activeChapterIndex,
    progressPercent,
    currentFormatted,
    totalFormatted,
  } = computeChromaticIndex(currentSlide, totalSlides);
  const folioStr = `${currentFormatted} / ${totalFormatted}`;

  const headerBg = isLight
    ? 'bg-[#FFF5F2]/94 text-[#1C0A12] border-[#9D174D]/10'
    : 'bg-[#09040A]/86 text-[#FFF8F6] border-[#FFC6D4]/10';

  const footerBg = isLight
    ? 'bg-[#FFF5F2]/94 text-[#1C0A12] border-[#9D174D]/10'
    : 'bg-[#09040A]/88 text-[#FFF8F6] border-[#FFC6D4]/10';

  const ghostBtn = isLight
    ? 'text-[#1C0A12]/65 hover:text-[#DB2777]'
    : 'text-[#FFF8F6]/62 hover:text-[#FB923C]';

  return (
    <>
      {/* TOP BAR: Whisper-Quiet Minimal Editorial Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[52px] border-b transition-colors duration-300 ${headerBg}`}
      >
        {/* Hair-Thin Pink-to-Orange Progress Filament */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[1.5px] overflow-hidden bg-current/8"
        >
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPercent}%`,
              background: isLight
                ? 'linear-gradient(90deg, #DB2777 0%, #F43F5E 50%, #EA580C 100%)'
                : 'linear-gradient(90deg, #EC4899 0%, #FB7185 50%, #F97316 100%)',
            }}
          />
        </div>

        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10">
          {/* Zone 1: Minimal Wordmark */}
          <button
            type="button"
            onClick={() => onJump(0)}
            aria-label="Return to opening slide"
            className="font-display text-lg sm:text-xl font-bold tracking-[0.16em] uppercase leading-none whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-75"
          >
            SENTINAL
          </button>

          {/* Zone 2: Clean Minimal Chapter Links */}
          <nav
            aria-label="Keynote chapters"
            className="hidden md:flex items-center gap-8"
          >
            {AGRUMEA_CHAPTERS.map((chapter, idx) => {
              const active = idx === activeChapterIndex;
              return (
                <button
                  key={chapter.label}
                  type="button"
                  onClick={() => onJump(chapter.targetSlide)}
                  className={`relative py-1 text-[12.5px] font-medium tracking-[0.03em] transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'opacity-100' : 'opacity-48 hover:opacity-90'
                  }`}
                >
                  {chapter.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full"
                      style={{
                        background: isLight
                          ? 'linear-gradient(90deg, #DB2777, #EA580C)'
                          : 'linear-gradient(90deg, #EC4899, #F97316)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Minimal Ghost Index Link */}
          <button
            type="button"
            onClick={onOpenOverview}
            aria-label="Open 17-slide presentation map"
            className={`font-mono-code text-[11px] font-medium tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ghostBtn}`}
          >
            Index · {totalSlides}
          </button>
        </div>
      </header>

      {/* BOTTOM DOCK: Airy Minimal Controls */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-50 h-[44px] border-t transition-colors duration-300 ${footerBg}`}
      >
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-6 sm:px-10">
          {/* Left: Minimal Theme Toggle + Quiet Folio */}
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onToggleCreamMode}
              aria-label={creamMode ? 'Switch to dark mode' : 'Switch to light mode'}
              title="Toggle Dark / Light surface (shortcut: C)"
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${ghostBtn}`}
            >
              {creamMode ? (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Light</span>
                </>
              )}
            </button>

            <span aria-hidden="true" className="h-3 w-px bg-current/15 shrink-0" />

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-code text-[11px] font-medium tabular-nums opacity-85 whitespace-nowrap shrink-0">
                {folioStr}
              </span>
              <span className="hidden lg:inline truncate text-[12px] opacity-48">
                {theme.title}
              </span>
            </div>
          </div>

          {/* Right: Voice Trigger + Quiet Utility Icons + Minimal Prev / Next */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleOrbTalk}
              aria-pressed={isTalkOpen}
              data-testid="toggle-orb-talk-btn"
              aria-label={isTalkOpen ? 'Close Ask Orb conversation' : 'Ask the Orb with your mic'}
              title="Talk with the LLM Orb via microphone or text (shortcut: M)"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-code text-[10.5px] font-medium uppercase tracking-[0.1em] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isTalkOpen
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white shadow-[0_0_16px_-2px_rgba(236,72,153,0.6)]'
                  : ghostBtn
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>{isTalkListening ? 'Listening' : isTalkOpen ? 'Talking' : 'Ask Orb'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleOrbVoice}
              aria-pressed={isVoiceActive}
              aria-label={isVoiceActive ? 'Turn off Orb Voice narrator' : 'Turn on Orb Voice narrator'}
              title="Let the 3D Sunset Orb narrate every slide (shortcut: V)"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-code text-[10.5px] font-medium uppercase tracking-[0.1em] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isVoiceActive
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white shadow-[0_0_16px_-2px_rgba(249,115,22,0.55)]'
                  : ghostBtn
              }`}
            >
              <AudioLines className="h-3.5 w-3.5" />
              <span>{isVoiceActive ? (isSpeaking ? 'Speaking' : 'Voice On') : 'Voice'}</span>
            </button>

            <button
              type="button"
              onClick={onExportHtml}
              aria-label="Export standalone HTML presentation"
              title="Export standalone HTML deck"
              className={`hidden md:inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 ${ghostBtn}`}
            >
              <Download className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen (F)'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 ${ghostBtn}`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>

            <span aria-hidden="true" className="h-3 w-px bg-current/15 shrink-0" />

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                disabled={currentSlide === 0}
                aria-label="Previous slide"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors shrink-0 ${
                  currentSlide === 0
                    ? 'opacity-22 cursor-not-allowed'
                    : `cursor-pointer ${ghostBtn}`
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={currentSlide === totalSlides - 1}
                aria-label="Next slide"
                className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-[11px] font-medium tracking-[0.04em] transition-all whitespace-nowrap shrink-0 ${
                  currentSlide === totalSlides - 1
                    ? 'opacity-22 cursor-not-allowed'
                    : isLight
                      ? 'bg-[#1C0A12] text-white hover:bg-[#DB2777] cursor-pointer'
                      : 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white hover:opacity-90 cursor-pointer'
                }`}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

import React from 'react';
import { X } from 'lucide-react';
import { SLIDE_THEMES } from '../utils/slideThemes';

interface OverviewModalProps {
  isOpen: boolean;
  currentSlide: number;
  onClose: () => void;
  onSelectSlide: (index: number) => void;
}

export const OverviewModal: React.FC<OverviewModalProps> = ({
  isOpen,
  currentSlide,
  onClose,
  onSelectSlide,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentation slide map"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#09040A]/92 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-3xl border border-[#FFC6D4]/18 bg-[#120710] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#FFC6D4]/14 px-6 py-4 sm:px-8">
          <div>
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FB923C]">
              Quick Jump · All 17 Slides
            </p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
              SENTINAL Slide Map
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close presentation map"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFC6D4]/25 text-white transition-colors hover:border-[#F97316] hover:bg-gradient-to-r hover:from-[#EC4899] hover:to-[#F97316] hover:text-white cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SLIDE_THEMES.map((slide) => {
              const isCurrent = slide.index === currentSlide;
              return (
                <button
                  key={slide.folio}
                  type="button"
                  onClick={() => {
                    onSelectSlide(slide.index);
                    onClose();
                  }}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                    isCurrent
                      ? 'border-[#FB7185] bg-[#240D1B] ring-1 ring-[#F97316]/70'
                      : 'border-[#FFC6D4]/14 bg-[#190A15] hover:border-[#FB923C]/55 hover:bg-[#240E1A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-code text-xs font-semibold tabular-nums ${
                        isCurrent ? 'text-[#FB923C]' : 'text-white/80'
                      }`}
                    >
                      {slide.folio} / 17
                    </span>
                    <span className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[#C79FA9]">
                      {slide.chapter}
                    </span>
                  </div>

                  <p className="font-display mt-4 text-base font-bold uppercase tracking-tight leading-snug text-white">
                    {slide.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FFC6D4]/14 px-6 py-3 font-mono-code text-[11px] text-[#C79FA9] sm:px-8">
          <span>Arrows / Space: Move · V: Orb Voice · O: Map · C: Core / Light · F: Fullscreen</span>
          <span>Tap any slide to jump straight there</span>
        </div>
      </div>
    </div>
  );
};

export interface AgrumeaChapterLink {
  label: string;
  targetSlide: number;
  endSlide: number;
  swatchHex: string;
}

export const AGRUMEA_CHAPTERS: AgrumeaChapterLink[] = [
  { label: 'Intro', targetSlide: 0, endSlide: 1, swatchHex: '#E94E1B' },
  { label: 'The Build', targetSlide: 2, endSlide: 7, swatchHex: '#1D6B42' },
  { label: 'Receipts', targetSlide: 8, endSlide: 12, swatchHex: '#51265C' },
  { label: 'Ship It', targetSlide: 13, endSlide: 15, swatchHex: '#232B52' },
  { label: 'Credits', targetSlide: 16, endSlide: 16, swatchHex: '#762530' },
];

export interface ChromaticIndexState {
  currentFormatted: string;
  totalFormatted: string;
  progressPercent: number;
  activeChapterIndex: number;
  activeSwatchHex: string;
}

export function formatChromaticFolio(index: number): string {
  const safe = Math.max(1, Math.floor(index) + 1);
  return String(safe).padStart(2, '0');
}

export function computeChromaticIndex(
  currentSlide: number,
  totalSlides: number
): ChromaticIndexState {
  const safeTotal = Math.max(1, Math.floor(totalSlides));
  const clamped = Math.max(0, Math.min(safeTotal - 1, Math.floor(currentSlide)));
  const progressPercent =
    safeTotal <= 1 ? 100 : Math.round((clamped / (safeTotal - 1)) * 100);

  let activeChapterIndex = 0;
  for (let i = 0; i < AGRUMEA_CHAPTERS.length; i += 1) {
    const ch = AGRUMEA_CHAPTERS[i];
    if (clamped >= ch.targetSlide && clamped <= ch.endSlide) {
      activeChapterIndex = i;
      break;
    }
  }

  return {
    currentFormatted: formatChromaticFolio(clamped),
    totalFormatted: String(safeTotal).padStart(2, '0'),
    progressPercent,
    activeChapterIndex,
    activeSwatchHex: AGRUMEA_CHAPTERS[activeChapterIndex]?.swatchHex ?? '#E94E1B',
  };
}

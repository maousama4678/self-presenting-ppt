import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGRUMEA_CHAPTERS,
  formatChromaticFolio,
  computeChromaticIndex,
} from './agrumeaMetrics';

test('AGRUMEA_CHAPTERS covers slides 0 through 16 contiguously with 5 distinct swatches', () => {
  assert.equal(AGRUMEA_CHAPTERS.length, 5);
  assert.equal(AGRUMEA_CHAPTERS[0].targetSlide, 0);
  assert.equal(AGRUMEA_CHAPTERS[4].endSlide, 16);
  const swatches = new Set(AGRUMEA_CHAPTERS.map((c) => c.swatchHex));
  assert.equal(swatches.size, 5);
});

test('formatChromaticFolio zero-pads folio numbers cleanly', () => {
  assert.equal(formatChromaticFolio(0), '01');
  assert.equal(formatChromaticFolio(8), '09');
  assert.equal(formatChromaticFolio(16), '17');
});

test('computeChromaticIndex maps slides to chapter indices and progress percentages', () => {
  const start = computeChromaticIndex(0, 17);
  assert.equal(start.currentFormatted, '01');
  assert.equal(start.progressPercent, 0);
  assert.equal(start.activeChapterIndex, 0);

  const mid = computeChromaticIndex(10, 17);
  assert.equal(mid.currentFormatted, '11');
  assert.equal(mid.activeChapterIndex, 2);
  assert.equal(mid.activeSwatchHex, '#51265C');

  const end = computeChromaticIndex(16, 17);
  assert.equal(end.currentFormatted, '17');
  assert.equal(end.progressPercent, 100);
  assert.equal(end.activeChapterIndex, 4);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_STAGE_PRESETS,
  getCoreStagePreset,
  resolveCoreHorizontalOffset,
} from './intelligenceCoreChoreography';

test('CORE_STAGE_PRESETS defines all 17 slides with valid shader bounds', () => {
  assert.equal(CORE_STAGE_PRESETS.length, 17);
  CORE_STAGE_PRESETS.forEach((preset, idx) => {
    assert.equal(preset.slideIndex, idx);
    assert.ok(preset.distortionFreq >= 1.0 && preset.distortionFreq <= 3.5);
    assert.ok(preset.distortionAmp >= 0.08 && preset.distortionAmp <= 0.55);
    assert.ok(preset.cameraZ >= 4.0 && preset.cameraZ <= 7.0);
    assert.equal(preset.rimColor.length, 3);
  });
});

test('Hero (01), Act dividers (03, 09, 14), and Finale (17) center the 3D core', () => {
  for (const idx of [0, 2, 8, 13, 16]) {
    assert.equal(getCoreStagePreset(idx).xDesktop, 0);
  }
});

test('getCoreStagePreset clamps out-of-bounds slide indices safely', () => {
  assert.equal(getCoreStagePreset(-4).slideIndex, 0);
  assert.equal(getCoreStagePreset(99).slideIndex, 16);
});

test('resolveCoreHorizontalOffset centers on mobile and scales gracefully on tablet/desktop', () => {
  const rightShifted = getCoreStagePreset(1);
  assert.equal(resolveCoreHorizontalOffset(rightShifted, 390), 0);
  assert.ok(resolveCoreHorizontalOffset(rightShifted, 900) > 0);
  assert.equal(resolveCoreHorizontalOffset(rightShifted, 1440), rightShifted.xDesktop);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SLIDE_THEMES,
  getSlideTheme,
  getTransitionClassName,
  resolveSlideAtmosphere,
  isSlideDarkSurface,
} from './slideThemes';

test('SLIDE_THEMES defines all 17 multi-color Agrumea keynote slides', () => {
  assert.equal(SLIDE_THEMES.length, 17);
  assert.equal(SLIDE_THEMES[0].folio, '01');
  assert.equal(SLIDE_THEMES[16].folio, '17');
});

test('uses at least 5 distinct chromatic atmospheres across the 17 slides', () => {
  const atmospheres = new Set(SLIDE_THEMES.map((s) => s.atmosphere));
  assert.ok(atmospheres.size >= 5, `Expected >= 5 atmospheres, got ${atmospheres.size}`);
  assert.ok(atmospheres.has('parchment'));
  assert.ok(atmospheres.has('marsala'));
  assert.ok(atmospheres.has('smeraldo'));
  assert.ok(atmospheres.has('indigo'));
  assert.ok(atmospheres.has('plum'));
  assert.ok(atmospheres.has('vermilion'));
});

test('never repeats transitions or layout archetypes on consecutive slides', () => {
  for (let i = 1; i < SLIDE_THEMES.length; i += 1) {
    assert.notEqual(
      SLIDE_THEMES[i].transition,
      SLIDE_THEMES[i - 1].transition,
      `Duplicate consecutive transition at slide ${i + 1}`
    );
    assert.notEqual(
      SLIDE_THEMES[i].archetype,
      SLIDE_THEMES[i - 1].archetype,
      `Duplicate consecutive archetype at slide ${i + 1}`
    );
  }
});

test('creamMode safely maps every slide to parchment light surface without contrast errors', () => {
  for (const slide of SLIDE_THEMES) {
    assert.equal(resolveSlideAtmosphere(slide, true), 'parchment');
    assert.equal(isSlideDarkSurface(slide, true), false);
    assert.equal(resolveSlideAtmosphere(slide, false), slide.atmosphere);
    assert.equal(isSlideDarkSurface(slide, false), slide.isDarkSurface);
  }
});

test('getSlideTheme clamps bounds and getTransitionClassName reflects active state', () => {
  assert.equal(getSlideTheme(-5).folio, '01');
  assert.equal(getSlideTheme(99).folio, '17');
  assert.equal(
    getTransitionClassName(SLIDE_THEMES[2], true),
    'slide-stage tx-arch-glide is-active'
  );
  assert.equal(
    getTransitionClassName(SLIDE_THEMES[2], false),
    'slide-stage tx-arch-glide is-inactive'
  );
});

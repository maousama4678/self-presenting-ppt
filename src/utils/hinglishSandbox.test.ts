import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeObfuscatedToken,
  maskOffensiveSpans,
  evaluateHinglishComment,
} from './hinglishSandbox';
import {
  ALL_SEVEN_MODELS,
  CONFUSION_MATRICES,
  DATASET_SOURCES,
  GUARDIAN_TOTEMS,
} from './presentationData';

test('decodeObfuscatedToken normalizes adversarial leetspeak to canonical Hinglish roots', () => {
  assert.equal(decodeObfuscatedToken('gh*tiya'), 'ghatiya');
  assert.equal(decodeObfuscatedToken('b3w4k00f'), 'bewakoof');
  assert.equal(decodeObfuscatedToken('l0s3r'), 'loser');
  assert.equal(decodeObfuscatedToken('ch@pri'), 'chapri');
});

test('maskOffensiveSpans surgically masks only offensive character spans while preserving spaces', () => {
  const input = 'Chup kr b3w4k00f, tu ek ghatiya l0s3r hai';
  const masked = maskOffensiveSpans(input, [
    [8, 16],
    [24, 31],
    [32, 37],
  ]);
  assert.equal(masked, 'Chup kr ********, tu ek ******* ***** hai');
});

test('evaluateHinglishComment distinguishes friendly banter (C0) from leetspeak insult (C2) and physical threat (C3)', () => {
  const banter = evaluateHinglishComment('Arre pagal hai kya bro haha, chill kar yaar!');
  assert.equal(banter.tierClass, 'C0');
  assert.equal(banter.toxicityPct, 4);

  const leetspeak = evaluateHinglishComment('Chup kr b3w4k00f, tu ek ghatiya l0s3r hai');
  assert.equal(leetspeak.tierClass, 'C2');
  assert.ok(leetspeak.toxicityPct >= 95);
  assert.ok(leetspeak.maskedText.includes('********'));

  const threat = evaluateHinglishComment('Bahar mil tujhe batata hoon, teri khair nahi');
  assert.equal(threat.tierClass, 'C3');
  assert.equal(threat.toxicityPct, 99);
});

test('confusion matrices sum to exactly 3,000 samples per class and 12,000 total', () => {
  for (const key of ['s26', 'mbert'] as const) {
    const cm = CONFUSION_MATRICES[key];
    let grandTotal = 0;
    cm.matrix.forEach((row, idx) => {
      const rowSum = row.reduce((a, b) => a + b, 0);
      assert.equal(rowSum, cm.totals[idx]);
      assert.equal(rowSum, 3000);
      grandTotal += rowSum;
    });
    assert.equal(grandTotal, 12000);
  }
});

test('all 7 benchmark models progress monotonically in Macro F1 up to 95.1%', () => {
  assert.equal(ALL_SEVEN_MODELS.length, 7);
  for (let i = 1; i < ALL_SEVEN_MODELS.length; i++) {
    assert.ok(ALL_SEVEN_MODELS[i].f1 > ALL_SEVEN_MODELS[i - 1].f1);
  }
  assert.equal(ALL_SEVEN_MODELS[6].f1, 95.1);
  assert.equal(GUARDIAN_TOTEMS.length, 6);
  assert.equal(DATASET_SOURCES.length, 5);
});

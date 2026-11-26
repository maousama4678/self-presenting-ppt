import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORB_SLIDE_SCRIPTS,
  FREE_NEURAL_VOICE_OPTIONS,
  getOrbVoiceScript,
  isValidFreeNeuralVoiceId,
  resolveActiveBeatIndex,
} from './orbVoiceScripts.ts';

test('ORB_SLIDE_SCRIPTS covers all 17 slides contiguously with concise Gen Z spoken copy and beats', () => {
  assert.equal(ORB_SLIDE_SCRIPTS.length, 17);
  ORB_SLIDE_SCRIPTS.forEach((script, idx) => {
    assert.equal(script.slideIndex, idx);
    assert.equal(script.folio, String(idx + 1).padStart(2, '0'));
    assert.ok(script.headline.length >= 4);
    assert.ok(script.speech.length >= 80 && script.speech.length <= 460);
    assert.ok(script.beats.length >= 3 && script.beats.length <= 4);
    assert.equal(script.beats[0].startRatio, 0);
    for (let i = 1; i < script.beats.length; i++) {
      assert.ok(
        script.beats[i].startRatio > script.beats[i - 1].startRatio,
        `Slide ${script.folio} beats must have strictly increasing startRatio`
      );
      assert.ok(script.beats[i].startRatio < 1);
    }
  });
});

test('getOrbVoiceScript clamps out-of-range slide indices safely', () => {
  assert.equal(getOrbVoiceScript(-4).folio, '01');
  assert.equal(getOrbVoiceScript(0).folio, '01');
  assert.equal(getOrbVoiceScript(11).folio, '12');
  assert.equal(getOrbVoiceScript(99).folio, '17');
});

test('resolveActiveBeatIndex resolves boundaries accurately', () => {
  const beats = getOrbVoiceScript(0).beats;
  assert.equal(resolveActiveBeatIndex(beats, -0.2), 0);
  assert.equal(resolveActiveBeatIndex(beats, 0), 0);
  assert.equal(resolveActiveBeatIndex(beats, 0.35), 0);
  assert.equal(resolveActiveBeatIndex(beats, 0.36), 1);
  assert.equal(resolveActiveBeatIndex(beats, 0.7), 2);
  assert.equal(resolveActiveBeatIndex(beats, 1.2), beats.length - 1);
});

test('isValidFreeNeuralVoiceId validates the 5 supported human neural voices', () => {
  assert.equal(FREE_NEURAL_VOICE_OPTIONS.length, 5);
  assert.equal(FREE_NEURAL_VOICE_OPTIONS[0].id, 'en-US-AvaMultilingualNeural');
  assert.equal(isValidFreeNeuralVoiceId('en-IN-NeerjaExpressiveNeural'), true);
  for (const opt of FREE_NEURAL_VOICE_OPTIONS) {
    assert.equal(isValidFreeNeuralVoiceId(opt.id), true);
  }
  assert.equal(isValidFreeNeuralVoiceId('unknown-voice'), false);
  assert.equal(isValidFreeNeuralVoiceId(null), false);
});

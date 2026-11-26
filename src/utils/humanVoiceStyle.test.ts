import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStudioVoicePersona,
  humanizeForStudioSpeech,
  STUDIO_VOICE_PERSONAS,
} from './humanVoiceStyle.ts';
import { FREE_NEURAL_VOICE_OPTIONS } from './orbVoiceScripts.ts';

test('STUDIO_VOICE_PERSONAS maps every voice option to a valid Gemini studio voice and style', () => {
  const validNames = new Set(['Zephyr', 'Puck', 'Kore', 'Fenrir', 'Charon']);
  for (const opt of FREE_NEURAL_VOICE_OPTIONS) {
    const persona = getStudioVoicePersona(opt.id);
    assert.ok(validNames.has(persona.geminiVoice), `Invalid voice ${persona.geminiVoice}`);
    assert.ok(persona.stylePrompt.length > 40);
    assert.equal(STUDIO_VOICE_PERSONAS[opt.id].edgeFallbackVoice, opt.id);
  }
});

test('humanizeForStudioSpeech rewrites technical jargon into natural spoken English', () => {
  const spoken = humanizeForStudioSpeech(
    'SENTINAL hits 0.53 ms on CPU with 95.1% Macro F1, S-PRISM 120K+ corpus, and C0 banter safety.'
  );
  assert.match(spoken, /Sentinal/);
  assert.match(spoken, /zero point five three milliseconds/);
  assert.match(spoken, /Macro F one/);
  assert.match(spoken, /S Prism/);
  assert.match(spoken, /over one hundred twenty thousand/);
  assert.match(spoken, /Class zero/);
  assert.doesNotMatch(spoken, /<breath>/);
});

test('humanizeForStudioSpeech inserts a natural <breath> marker only when allowBreathTags is true', () => {
  const multi =
    'Yo, welcome to SENTINAL! We run edge moderation in 0.53 ms without dropping a single frame.';
  const withBreath = humanizeForStudioSpeech(multi, { allowBreathTags: true });
  const withoutBreath = humanizeForStudioSpeech(multi, { allowBreathTags: false });

  assert.match(withBreath, /<breath>/);
  assert.doesNotMatch(withoutBreath, /<breath>/);
});

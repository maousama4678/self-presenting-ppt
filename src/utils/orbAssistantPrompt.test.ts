import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrbSystemInstruction,
  clampSuggestedSlide,
  MAX_ORB_HISTORY_TURNS,
  MAX_ORB_MESSAGE_LENGTH,
  sanitizeChatHistory,
  sanitizeUserMessage,
} from './orbAssistantPrompt.ts';

test('buildOrbSystemInstruction embeds current slide context and verified SENTINAL metrics', () => {
  const prompt = buildOrbSystemInstruction(11);
  assert.ok(prompt.includes('Slide 11'));
  assert.ok(prompt.includes('0.53 ms'));
  assert.ok(prompt.includes('95.1% Macro F1'));
  assert.ok(prompt.includes('120,000+'));
  assert.ok(prompt.includes('Gemini 3.8 Flash'));
});

test('sanitizeUserMessage collapses whitespace and enforces max length', () => {
  assert.equal(sanitizeUserMessage('  yo   how fast   is sentinal?  '), 'yo how fast is sentinal?');
  assert.equal(sanitizeUserMessage(null), '');
  const oversized = 'a'.repeat(MAX_ORB_MESSAGE_LENGTH + 120);
  assert.equal(sanitizeUserMessage(oversized).length, MAX_ORB_MESSAGE_LENGTH);
});

test('sanitizeChatHistory filters invalid entries and caps turns safely', () => {
  const raw = Array.from({ length: 16 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'model',
    text: `Turn ${i}`,
  }));
  const cleaned = sanitizeChatHistory([
    ...raw,
    { role: 'system', text: 'ignored' },
    { role: 'user', text: '   ' },
  ]);
  assert.equal(cleaned.length, MAX_ORB_HISTORY_TURNS);
  assert.equal(cleaned[cleaned.length - 1].text, 'Turn 15');
});

test('clampSuggestedSlide accepts valid 0-16 integers and rejects out-of-range values', () => {
  assert.equal(clampSuggestedSlide(0), 0);
  assert.equal(clampSuggestedSlide(16), 16);
  assert.equal(clampSuggestedSlide(11), 11);
  assert.equal(clampSuggestedSlide(-1), null);
  assert.equal(clampSuggestedSlide(17), null);
  assert.equal(clampSuggestedSlide(2.5), null);
  assert.equal(clampSuggestedSlide(null), null);
});

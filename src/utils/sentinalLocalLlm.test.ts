import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSentinalOrbReply } from './sentinalLocalLlm.ts';

test('generateSentinalOrbReply handles casual greetings and Hinglish small talk naturally', () => {
  const greet = generateSentinalOrbReply('Yo, how are you doing?', 0, []);
  assert.ok(greet.reply.length > 20);
  assert.equal(greet.suggestedSlide, null);
  assert.equal(greet.topicId, 'vibe_check');

  const hinglish = generateSentinalOrbReply('bhai kya haal hai', 0, []);
  assert.ok(hinglish.reply.length > 20);
  assert.equal(hinglish.topicId, 'vibe_check');
});

test('generateSentinalOrbReply remembers user name across multi-turn conversation', () => {
  const intro = generateSentinalOrbReply('Hey my name is Anubhav', 0, []);
  assert.match(intro.reply, /Anubhav/);

  const recall = generateSentinalOrbReply('What is my name?', 0, [
    { role: 'user', text: 'Hey my name is Anubhav' },
    { role: 'model', text: intro.reply },
  ]);
  assert.match(recall.reply, /Anubhav/);
});

test('generateSentinalOrbReply answers SENTINAL speed, benchmarks, and typos via semantic retrieval', () => {
  const speed = generateSentinalOrbReply('How fast is SENTINAL?', 0, []);
  assert.match(speed.reply, /0\.53|zero point five three/i);

  const typo = generateSentinalOrbReply('why does sentnel beat mbert', 2, []);
  assert.match(typo.reply, /95\.1%|mBERT/i);

  // Follow-up question dives deeper into the previous topic
  const deeper = generateSentinalOrbReply('tell me more', 2, [
    { role: 'user', text: 'How fast is SENTINAL?' },
    { role: 'model', text: speed.reply },
  ]);
  assert.match(deeper.reply, /Aho-Corasick|BK-Tree|zero-copy/i);
});

test('generateSentinalOrbReply executes live Hinglish moderation checks directly inside chat', () => {
  const banter = generateSentinalOrbReply('test "bhai tu pagal hai kya lol"', 0, []);
  assert.equal(banter.topicId, 'live_sandbox_eval');
  assert.match(banter.reply, /C0/);

  const threat = generateSentinalOrbReply('test "tu bahar mil batata hoon"', 0, []);
  assert.equal(threat.topicId, 'live_sandbox_eval');
  assert.match(threat.reply, /C3/);
});

test('generateSentinalOrbReply supports slide navigation commands and arithmetic', () => {
  const nav = generateSentinalOrbReply('Show me the roadmap', 0, []);
  assert.equal(nav.suggestedSlide, 15);
  assert.match(nav.reply, /2026|roadmap/i);

  const next = generateSentinalOrbReply('next slide', 3, []);
  assert.equal(next.suggestedSlide, 4);

  const math = generateSentinalOrbReply('what is 25 * 4?', 0, []);
  assert.match(math.reply, /100/);
});

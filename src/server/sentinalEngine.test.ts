import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AhoCorasickTrie,
  PhoneticBKTree,
  SentinalBackendModel,
  SENTINAL_LEXICON,
  SlidingTemporalGraph,
  levenshteinDistance,
} from './sentinalEngine.ts';

test('AhoCorasickTrie matches multi-word threat phrases and single stems in one O(L+z) pass', () => {
  const trie = new AhoCorasickTrie();
  trie.insert('bahar mil', 'phrase');
  trie.insert('ghatiya', 'lexicon');
  trie.insert('bc', 'lexicon');
  trie.buildFailureLinks();

  const hits = trie.search('tu bahar mil ghatiya aadmi');
  const patterns = hits.map((h) => h.pattern);
  assert.ok(patterns.includes('bahar mil'));
  assert.ok(patterns.includes('ghatiya'));

  // Word boundary guard prevents "bc" matching inside "abcdef"
  const falseHit = trie.search('abcdef');
  assert.equal(falseHit.length, 0);
});

test('PhoneticBKTree snaps fuzzy Hinglish typos (d <= 2) back to canonical roots', () => {
  const bk = new PhoneticBKTree();
  for (const [word, entry] of Object.entries(SENTINAL_LEXICON)) {
    bk.insert(word, entry);
  }

  assert.equal(levenshteinDistance('gatiya', 'ghatiya'), 1);
  const hit1 = bk.searchBest('gatiya', 2);
  assert.ok(hit1);
  assert.equal(hit1.entry.canonical, 'ghatiya');
  assert.equal(hit1.distance, 1);

  const hit2 = bk.searchBest('bawakof', 2);
  assert.ok(hit2);
  assert.equal(hit2.entry.canonical, 'bewakoof');
});

test('SlidingTemporalGraph detects repeated copy-pasta toxic raid bursts within 60 seconds', () => {
  const graph = new SlidingTemporalGraph(60_000);
  const t0 = 1_000_000;
  const r1 = graph.recordAndInspect('chan-1', 'tu ghatiya loser hai', true, t0);
  const r2 = graph.recordAndInspect('chan-1', 'tu ghatiya loser hai', true, t0 + 1000);
  const r3 = graph.recordAndInspect('chan-1', 'tu ghatiya loser hai', true, t0 + 2000);

  assert.equal(r1.raidDetected, false);
  assert.equal(r2.raidDetected, false);
  assert.equal(r3.raidDetected, true);
  assert.equal(r3.duplicateCount, 3);
});

test('SentinalBackendModel classifies banter (C0), gray-zone sarcasm (C1), leetspeak insult (C2), and physical threat (C3)', () => {
  const model = new SentinalBackendModel();

  const banter = model.analyzeLocalEdge('Bhai tu pagal hai kya lol OP clutch!', { recordTemporal: false });
  assert.equal(banter.tierClass, 'C0');
  assert.ok(banter.toxicityPct <= 15);
  assert.equal(banter.maskedText, banter.originalText);

  const sarcasm = model.analyzeLocalEdge('Wah kya overacting hai, bada aaya expert', { recordTemporal: false });
  assert.equal(sarcasm.tierClass, 'C1');
  assert.equal(sarcasm.routingTier, 'GEMINI_3_8_FLASH_TIER_2');

  const leet = model.analyzeLocalEdge('Tu ek number ka gh@t1ya b3w4k00f hai', { recordTemporal: false });
  assert.equal(leet.tierClass, 'C2');
  assert.ok(leet.toxicityPct >= 90);
  assert.ok(leet.maskedText.includes('***'));
  assert.ok(leet.pipelineTrace.leetspeakDecoded >= 1);

  const threat = model.analyzeLocalEdge('Tu bahar mil tujhe batata hoon khair nahi teri', { recordTemporal: false });
  assert.equal(threat.tierClass, 'C3');
  assert.ok(threat.toxicityPct >= 95);

  const probSum =
    threat.classProbs.C0 + threat.classProbs.C1 + threat.classProbs.C2 + threat.classProbs.C3;
  assert.ok(Math.abs(probSum - 1) < 0.02);
});

import { evaluateHinglishComment } from './hinglishSandbox.ts';
import { getOrbVoiceScript, ORB_SLIDE_SCRIPTS } from './orbVoiceScripts.ts';
import { OrbChatTurn } from './orbAssistantPrompt.ts';

export interface LocalLlmResponse {
  reply: string;
  suggestedSlide: number | null;
  topicId: string;
  confidence: number;
}

interface KnowledgeTopic {
  id: string;
  slideIndex: number | null;
  navKeywords: string[];
  corpus: string;
  replies: string[];
  deepReply: string;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'me', 'my', 'you', 'your', 'we', 'our', 'they', 'their', 'it', 'its',
  'this', 'that', 'these', 'those', 'of', 'to', 'in', 'on', 'at', 'for', 'with',
  'by', 'from', 'as', 'into', 'about', 'can', 'could', 'would', 'should', 'will',
  'do', 'does', 'did', 'have', 'has', 'had', 'just', 'like', 'so', 'very', 'really',
  'please', 'plz', 'pls', 'hey', 'yo', 'bro', 'orb', 'tell', 'explain', 'give', 'me',
]);

const SLANG_MAP: Record<string, string> = {
  u: 'you',
  ur: 'your',
  r: 'are',
  idk: 'dont know',
  tbh: 'honestly',
  ngl: 'honestly',
  fr: 'for real',
  wyd: 'what are you doing',
  wbu: 'how about you',
  hbu: 'how about you',
  sup: 'whats up',
  wassup: 'whats up',
  wsg: 'whats good',
  nm: 'not much',
  thx: 'thanks',
  ty: 'thanks',
  tysm: 'thanks',
  gn: 'good night',
  gm: 'good morning',
  pls: 'please',
  plz: 'please',
  kya: 'what',
  kaise: 'how',
  kaisa: 'how',
  haal: 'doing',
  batao: 'tell',
  bata: 'tell',
  shukriya: 'thanks',
  dhanyawad: 'thanks',
  namaste: 'hello',
  mast: 'great',
  badiya: 'great',
  badhiya: 'great',
  theek: 'good',
  thik: 'good',
  yaar: 'bro',
  bhai: 'bro',
  sentnel: 'sentinal',
  sentinel: 'sentinal',
};

const KNOWLEDGE_TOPICS: readonly KnowledgeTopic[] = [
  {
    id: 'overview',
    slideIndex: 0,
    navKeywords: ['intro', 'introduction', 'overview', 'start', 'beginning', 'home'],
    corpus:
      'what is sentinal overview project summary elevator pitch hinglish cyberbullying shield moderation platform indian social media livestream chat intelligence core purpose problem solved',
    replies: [
      'SENTINAL is an ultra-fast Hinglish cyberbullying shield built for chaotic Indian livestream chats and social feeds. It catches real hate and threats in 0.53 milliseconds at 95.1% Macro F1 while leaving friendly banter completely unbothered.',
      'Basically, SENTINAL is an edge-first Hinglish moderation engine. Instead of banning friends for playful roasts or choking on slow cloud GPUs, it scores real harassment in half a millisecond with 97.6% hate recall.',
    ],
    deepReply:
      'Under the hood, SENTINAL fuses a six-module local edge pipeline with a 120,000-sample S-PRISM Hinglish dataset. Ninety-six percent of chat messages are decided locally in 0.53 milliseconds, and only the tricky four percent edge cases ever touch cloud escalation.',
  },
  {
    id: 'speed_latency',
    slideIndex: 8,
    navKeywords: ['speed', 'latency', 'fast', 'edge'],
    corpus:
      'how fast speed latency milliseconds ms 0.53 edge inference real time lag throughput cpu gpu local lightweight performance quick',
    replies: [
      'We are genuinely built different on speed. SENTINAL runs local edge inference in 0.53 milliseconds flat, which is over 800 times faster than heavy transformers like mBERT or MuRIL without needing a single cloud GPU.',
      'Zero point five three milliseconds per comment on plain CPU edge hardware. That means thousands of chaotic Indian livestream chat messages get scored live before a single frame even drops.',
    ],
    deepReply:
      'The secret is zero-copy algorithmic engineering: an O of N Aho-Corasick trie scans tokens in microseconds, a Phonetic BK-Tree decodes leetspeak instantly, and a lightweight linear-plus-graph scorer finishes before heavy neural models even finish tokenizing.',
  },
  {
    id: 'accuracy_metrics',
    slideIndex: 9,
    navKeywords: ['metrics', 'accuracy', 'score', 'f1', 'receipts'],
    corpus:
      'accuracy macro f1 95.1 roc auc 0.988 hate recall 97.6 false bans 84 percent precision performance numbers stats results',
    replies: [
      'Here are the receipts: SENTINAL hits 95.1% Macro F1, a 0.988 ROC-AUC, and 97.6% hate recall across our 12,000-comment balanced test split, while cutting false banter bans by 84%.',
      'Numbers do not lie — 95.1% Macro F1, 97.6% recall on real abuse, and 0.988 ROC-AUC. Best part is 92.9% accuracy on chill friendly banter so normal creators stop getting unfairly muted.',
    ],
    deepReply:
      'We evaluated across 93,400 total evaluations and a strict 12,000-sample held-out test split with 3,000 comments per class. Every single severity tier from C0 banter to C3 physical threats stays balanced instead of gaming accuracy on easy majority classes.',
  },
  {
    id: 'hinglish_problem',
    slideIndex: 1,
    navKeywords: ['problem', 'hinglish', 'why', 'banter'],
    corpus:
      'why hinglish breaks english filters code switching romanized hindi slang banter false positives friendly roasts bhai pagal Indian internet problem',
    replies: [
      'Standard English filters completely crash on Indian internet chats because people code-switch mid-sentence, spell Hindi in Roman script, and roast their best friends with words that look toxic out of context.',
      'Traditional moderators either miss disguised Hinglish abuse or falsely ban friends saying chill banter like bhai tu pagal hai kya lol. SENTINAL was engineered specifically to tell friendly hype apart from actual hate.',
    ],
    deepReply:
      'Indian chats mix Romanized Hindi, English slang, emojis, phonetic spellings like ghatia or bewakof, and adversarial leetspeak in a single line. English-only models have near-blind recall on Hindi roots, while blunt keyword lists nuke harmless gaming banter.',
  },
  {
    id: 'dataset_sprism',
    slideIndex: 4,
    navKeywords: ['dataset', 'data', 'sprism', 'prism', 'corpus'],
    corpus:
      's-prism sprism dataset training data 120k 120000 samples 93.4k evaluations 12000 test split 3199 vectors corpus labeling balanced classes',
    replies: [
      'SENTINAL is backed by S-PRISM, a curated 120,000-plus Hinglish moderation corpus with 93,400 evaluations, 3,199 semantic vectors, and a balanced 12,000-sample test split of 3,000 comments per tier.',
      'Instead of scraping noisy Western datasets, we built the S-PRISM stack with over 120,000 real Hinglish examples covering friendly banter, subtle sarcasm, leetspeak harassment, and explicit threats.',
    ],
    deepReply:
      'Having 3,000 cleanly labeled samples in each of the four classes prevents the classic imbalance trap where a model scores high just by guessing harmless on everything. It forces sharp boundaries between C0 banter, C1 friction, C2 harassment, and C3 threats.',
  },
  {
    id: 'four_tiers',
    slideIndex: 5,
    navKeywords: ['tiers', 'classes', 'rubric', 'c0', 'c1', 'c2', 'c3'],
    corpus:
      'four tier taxonomy classes c0 c1 c2 c3 banter mild friction targeted harassment severe threat rubric classification levels escalation',
    replies: [
      'SENTINAL sorts every message into four clear tiers: C0 is chill friendly banter that stays untouched, C1 is mild friction or sarcasm, C2 is targeted harassment that gets surgically span-masked, and C3 is a severe threat that triggers an instant lock.',
      'Rather than binary ban-or-allow, we use a four-tier rubric from C0 banter up to C3 physical threats. That way jokes flow freely, insults get cleanly masked in place, and real danger gets shut down immediately.',
    ],
    deepReply:
      'C0 banter keeps 92.9% pass-through safety, C1 borderline sarcasm between 40% and 65% confidence can escalate to Tier-2 context review, C2 insults get surgical token masking so the rest of the chat stays readable, and C3 threats trigger Priority Zero lock.',
  },
  {
    id: 'architecture_pipeline',
    slideIndex: 3,
    navKeywords: ['architecture', 'pipeline', 'modules', 'how it works', 'stack'],
    corpus:
      'architecture six modules pipeline how does sentinal work system design flow stages guard trie bk-tree temporal graph classifier hybrid',
    replies: [
      'SENTINAL runs a crisp six-module pipeline: Input Guard normalizes text, an Aho-Corasick Trie scans patterns in linear time, a Phonetic BK-Tree decodes leetspeak, a Sliding Temporal Graph tracks chat context, the Edge Scorer classifies in 0.53 ms, and ambiguous cases route to Tier-2 hybrid review.',
      'Think of the architecture like a relay team on edge CPU. Six specialized modules clean obfuscation, read conversation momentum, and score toxicity locally, escalating only the toughest 4% of sarcasm to the cloud.',
    ],
    deepReply:
      'Each module covers the blind spot of the previous one: the trie gives raw speed, the BK-Tree breaks spelling disguises, the temporal graph catches coordinated pile-ons across messages, and hybrid Tier-2 handles subtle cultural irony without paying cloud latency on normal chat.',
  },
  {
    id: 'trie_bktree',
    slideIndex: 6,
    navKeywords: ['trie', 'aho', 'corasick', 'bktree', 'bk-tree', 'leetspeak', 'obfuscation'],
    corpus:
      'aho corasick trie phonetic bk-tree bk tree leetspeak obfuscation spelling tricks numbers symbols cipher decode character substitution',
    replies: [
      'Trolls love hiding slurs with numbers and symbols like b3w4k00f or ghat1ya. Our Aho-Corasick Trie scans the whole sentence in one O of N pass, while the Phonetic BK-Tree snaps obfuscated spellings straight back to their Hindi roots.',
      'Even if someone swaps letters with at-signs, zeros, or weird Hindi transliterations, the Phonetic BK-Tree computes edit distance in microseconds and exposes the real toxic token in 4K.',
    ],
    deepReply:
      'First we strip decorative punctuation and map leetspeak digits back to characters, then collapse stretched vowels like looooser. Any near-miss token hits the BK-Tree within small Levenshtein radius so evasive spellings cannot slip past the edge layer.',
  },
  {
    id: 'temporal_graph',
    slideIndex: 7,
    navKeywords: ['temporal', 'graph', 'context', 'history', 'dogpiling'],
    corpus:
      'sliding temporal graph multi message context conversation history dogpiling raid velocity user behavior repeat offender momentum',
    replies: [
      'Single-comment filters miss coordinated harassment. Our Sliding Temporal Graph tracks recent messages and burst velocity across users so a harmless word in isolation still gets flagged if it is part of a targeted pile-on.',
      'The Sliding Temporal Graph gives SENTINAL short-term memory. It sees whether two buddies are laughing back and forth or ten accounts are suddenly dogpiling one creator.',
    ],
    deepReply:
      'By keeping a rolling time window of sender-target edges and banter anchors like lol, bro, or bhai, the graph boosts precision on sarcasm while slamming the brakes on coordinated chat raids.',
  },
  {
    id: 'benchmarks_mbert',
    slideIndex: 10,
    navKeywords: ['benchmark', 'benchmarks', 'mbert', 'muril', 'comparison', 'models'],
    corpus:
      'why beat mbert muril xlm-roberta indicbert toxic-bert tf-idf comparison benchmark table faster accurate outperform transformer',
    replies: [
      'Heavy transformers like mBERT and MuRIL take hundreds of milliseconds on GPUs and still stumble on messy Hinglish leetspeak. SENTINAL beats them on Macro F1 at 95.1% while running in 0.53 milliseconds on a normal CPU.',
      'Compared against six baselines including mBERT, MuRIL, IndicBERT, and XLM-RoBERTa, SENTINAL takes the crown on both Macro F1 and speed — beating them in accuracy while being over 800 times quicker.',
    ],
    deepReply:
      'General multilingual transformers split Romanized Hindi slang into noisy subword fragments, which wrecks accuracy on obfuscated insults and costs huge inference latency. SENTINAL pairs domain-specific Hinglish normalization with calibrated edge scoring so it wins on both F1 and cost.',
  },
  {
    id: 'hybrid_tier2',
    slideIndex: 11,
    navKeywords: ['hybrid', 'tier 2', 'cloud', 'escalation', 'sarcasm'],
    corpus:
      'hybrid tier 2 escalation ambiguous sarcasm cloud fallback 96 percent local 4 percent edge cases cost savings api',
    replies: [
      'Ninety-six percent of chat messages are crystal clear and handled locally at 0.53 milliseconds for zero API cost. Only the gray-zone 4% where sarcasm sits between 40% and 65% confidence ever escalates to Tier-2 contextual review.',
      'That hybrid split is the cheat code: you get local edge speed and tiny server bills on almost all traffic, plus deep contextual reasoning whenever a comment is genuinely ambiguous.',
    ],
    deepReply:
      'By reserving heavy reasoning exclusively for uncertain C1 borderline comments, platforms slash moderation compute spend by over ninety percent while still catching subtle passive-aggressive Hinglish sarcasm.',
  },
  {
    id: 'confusion_matrix',
    slideIndex: 12,
    navKeywords: ['confusion', 'matrix', 'errors', 'false positives', 'recall'],
    corpus:
      'confusion matrix error analysis precision recall false positive false negative banter safe 92.9 diagonal 12000 test split',
    replies: [
      'Our confusion matrix across 12,000 balanced comments shows a razor-sharp diagonal: 92.9% banter safety on C0 and 97.6% recall on severe threats, slashing false bans by 84% compared to legacy filters.',
      'Most misclassifications stay strictly between adjacent mild tiers rather than confusing friendly jokes for threats. Real C3 threats almost never leak through.',
    ],
    deepReply:
      'In moderation, confusing C0 friendly banter for C2 harassment kills community engagement, while missing C3 threats risks real safety. SENTINAL optimizes both ends simultaneously with 97.6% threat recall and 84% fewer false banter bans.',
  },
  {
    id: 'sandbox_demo',
    slideIndex: 13,
    navKeywords: ['sandbox', 'demo', 'live test', 'try it', 'playground'],
    corpus:
      'live sandbox demo test comment try it interactive playground span masking highlight words',
    replies: [
      'You can actually test SENTINAL live right now! Jump to the sandbox slide, or just tell me something like test followed by a Hinglish sentence right here and I will classify it on the spot.',
      'Want to see it in action? Slide 14 has the live Hinglish sandbox, or just say test bhai tu pagal hai kya lol right here in chat and I will run the real moderation engine for you.',
    ],
    deepReply:
      'The live engine decodes leetspeak tokens, maps Hindi roots to Devanagari, computes token-level toxicity weights, and surgically masks only the offensive spans while leaving safe words untouched.',
  },
  {
    id: 'privacy_deployment',
    slideIndex: 14,
    navKeywords: ['privacy', 'deploy', 'deployment', 'edge', 'cost', 'scale'],
    corpus:
      'privacy edge deployment on device cost scale streaming platforms gaming discord youtube twitch api zero data leak',
    replies: [
      'Because 96% of moderation finishes locally in 0.53 milliseconds, user messages do not need to leave the edge node. That gives gaming chats and livestreams ironclad privacy and near-zero compute cost.',
      'SENTINAL drops right into high-volume livestream chats, gaming lobbies, and creator apps without melting your cloud budget or adding awkward moderation lag.',
    ],
    deepReply:
      'Running the core trie, BK-Tree, and edge scorer in lightweight memory means a single modest server core can moderate thousands of messages per second while keeping private chats on-device.',
  },
  {
    id: 'roadmap',
    slideIndex: 15,
    navKeywords: ['roadmap', 'future', '2026', '2027', 'next', 'plans'],
    corpus:
      'roadmap future plans 2026 2027 regional indian languages tamil telugu bengali marathi audio voice moderation wasm browser sdk',
    replies: [
      'Our 2026 to 2027 roadmap expands SENTINAL beyond Hinglish into Tanglish, Tenglish, Bengali, and Marathi, adds live voice-chat audio moderation, and ships a drop-in WebAssembly edge SDK.',
      'Next up on the roadmap: regional Indian code-mixed languages across 2026, real-time voice-lobby toxicity detection, and an ultra-light browser and mobile edge SDK for creators.',
    ],
    deepReply:
      'Phase one locks production Hinglish streaming plugins, phase two rolls out multi-Indic phonetic BK-Trees for Tamil, Telugu, Bengali, and Marathi, and phase three brings sub-10ms streaming audio moderation for voice lobbies.',
  },
  {
    id: 'team_credits',
    slideIndex: 16,
    navKeywords: ['team', 'credits', 'authors', 'creators', 'who made', 'who built', 'guide'],
    corpus:
      'who built created made sentinal team authors developers credits anubhav raj mani satyam ranjan nisha malhotra mentor guide',
    replies: [
      'SENTINAL was engineered by Anubhav Raj Mani and Satyam Ranjan, under the mentorship and guidance of Ms. Nisha Malhotra.',
      'Shoutout to the squad behind the build: Anubhav Raj Mani and Satyam Ranjan created SENTINAL, guided by Ms. Nisha Malhotra.',
    ],
    deepReply:
      'Anubhav Raj Mani and Satyam Ranjan designed the S-PRISM dataset pipeline, the 0.53 ms Hinglish edge engine, and this interactive Intelligence Core keynote under the guidance of Ms. Nisha Malhotra.',
  },
];

const JOKES = [
  'Why did the English moderation bot fail its Indian livestream interview? Because someone typed bhai tu katal hai and it called the police.',
  'How many cloud GPUs does SENTINAL need to moderate a chat? Zero. It finishes in 0.53 milliseconds while mBERT is still warming up its coffee.',
  'Why did the leetspeak troll rage-quit? Because our Phonetic BK-Tree read b3w4k00f faster than he typed it.',
  'A multilingual transformer walked into a Hinglish chat, saw bhai chill kar lol, panicked, and banned the whole server. SENTINAL just vibed.',
];

function normalizeRaw(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/([a-z])\1{2,}/g, '$1$1')
    .replace(/[^a-z0-9.\-+\/*()\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  const norm = normalizeRaw(text);
  if (!norm) return [];
  const rawTokens = norm.split(' ').filter(Boolean);
  const expanded: string[] = [];
  for (const t of rawTokens) {
    const mapped = SLANG_MAP[t] ?? t;
    for (const part of mapped.split(' ')) {
      if (part) expanded.push(part);
    }
  }
  return expanded;
}

function contentTokens(tokens: string[]): string[] {
  return tokens.filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function charTrigrams(text: string): Set<string> {
  const clean = text.replace(/[^a-z0-9]/g, '');
  const set = new Set<string>();
  if (clean.length < 3) {
    if (clean) set.add(clean);
    return set;
  }
  for (let i = 0; i <= clean.length - 3; i++) {
    set.add(clean.slice(i, i + 3));
  }
  return set;
}

// Precompute IDF weights and topic vectors once at module initialization
const TOPIC_INDEX = (() => {
  const docTokensList = KNOWLEDGE_TOPICS.map((topic) => {
    const tokens = contentTokens(tokenize(`${topic.corpus} ${topic.navKeywords.join(' ')}`));
    const tf = new Map<string, number>();
    for (const tok of tokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    const bigrams = new Set<string>();
    for (let i = 0; i < tokens.length - 1; i++) {
      bigrams.add(`${tokens[i]}_${tokens[i + 1]}`);
    }
    const trigrams = new Set<string>();
    for (const tok of tokens) {
      if (tok.length >= 4) {
        for (const tri of charTrigrams(tok)) trigrams.add(tri);
      }
    }
    return { topic, tf, bigrams, trigrams };
  });

  const df = new Map<string, number>();
  for (const doc of docTokensList) {
    for (const tok of doc.tf.keys()) {
      df.set(tok, (df.get(tok) ?? 0) + 1);
    }
  }
  const N = docTokensList.length;
  const idf = new Map<string, number>();
  for (const [tok, count] of df.entries()) {
    idf.set(tok, Math.log((N + 1) / (count + 1)) + 1);
  }

  return docTokensList.map((doc) => {
    let normSq = 0;
    const weights = new Map<string, number>();
    for (const [tok, count] of doc.tf.entries()) {
      const w = count * (idf.get(tok) ?? 1);
      weights.set(tok, w);
      normSq += w * w;
    }
    return {
      ...doc,
      weights,
      norm: Math.sqrt(normSq) || 1,
      idf,
    };
  });
})();

function pickFresh(options: readonly string[], history: readonly OrbChatTurn[], seedOffset = 0): string {
  const recentModel = new Set(
    history
      .filter((t) => t.role === 'model')
      .slice(-6)
      .map((t) => t.text.trim())
  );
  const unused = options.filter((opt) => !recentModel.has(opt.trim()));
  const pool = unused.length > 0 ? unused : options;
  const idx = (history.length + seedOffset) % pool.length;
  return pool[idx];
}

function extractUserName(text: string): string | null {
  const match = text.match(
    /(?:my name is|i am|im|i'm|call me|mera naam)\s+([a-zA-Z]{2,18})(?:\s|$|[.,!?])/i
  );
  if (!match) return null;
  const candidate = match[1].trim();
  const blocked = new Set([
    'good', 'great', 'fine', 'okay', 'ok', 'tired', 'bored', 'happy', 'sad', 'stressed',
    'nervous', 'anxious', 'hungry', 'sleepy', 'chill', 'chilling', 'doing', 'here', 'ready',
    'asking', 'curious', 'testing', 'trying', 'sorry', 'back', 'just', 'not', 'very', 'so',
    'really', 'actually', 'talking', 'looking', 'working', 'presenting', 'super', 'pretty',
    'the', 'a', 'an', 'your', 'from', 'in', 'on', 'at', 'good', 'mast', 'theek', 'badiya',
  ]);
  if (blocked.has(candidate.toLowerCase())) return null;
  return candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase();
}

function findRememberedName(history: readonly OrbChatTurn[]): string | null {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role === 'user') {
      const found = extractUserName(history[i].text);
      if (found) return found;
    }
  }
  return null;
}

function inferLastTopic(history: readonly OrbChatTurn[]): KnowledgeTopic | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    const scored = scoreKnowledgeTopics(turn.text);
    if (scored && scored.score >= 0.14) {
      return scored.topic;
    }
  }
  return null;
}

function scoreKnowledgeTopics(query: string): { topic: KnowledgeTopic; score: number } | null {
  const qTokens = contentTokens(tokenize(query));
  if (qTokens.length === 0) return null;

  const qTf = new Map<string, number>();
  for (const tok of qTokens) {
    qTf.set(tok, (qTf.get(tok) ?? 0) + 1);
  }
  const qBigrams = new Set<string>();
  for (let i = 0; i < qTokens.length - 1; i++) {
    qBigrams.add(`${qTokens[i]}_${qTokens[i + 1]}`);
  }
  const qTrigrams = new Set<string>();
  for (const tok of qTokens) {
    if (tok.length >= 4) {
      for (const tri of charTrigrams(tok)) qTrigrams.add(tri);
    }
  }

  let best: { topic: KnowledgeTopic; score: number } | null = null;

  for (const entry of TOPIC_INDEX) {
    let dot = 0;
    let qNormSq = 0;
    for (const [tok, count] of qTf.entries()) {
      const wq = count * (entry.idf.get(tok) ?? 1.4);
      qNormSq += wq * wq;
      const wd = entry.weights.get(tok);
      if (wd) dot += wq * wd;
    }
    const cosine = dot / ((Math.sqrt(qNormSq) || 1) * entry.norm);

    let bigramMatches = 0;
    for (const bg of qBigrams) {
      if (entry.bigrams.has(bg)) bigramMatches++;
    }
    const bigramBoost = qBigrams.size > 0 ? (bigramMatches / qBigrams.size) * 0.25 : 0;

    let trigramMatches = 0;
    for (const tri of qTrigrams) {
      if (entry.trigrams.has(tri)) trigramMatches++;
    }
    const trigramBoost = qTrigrams.size > 0 ? (trigramMatches / qTrigrams.size) * 0.18 : 0;

    const total = cosine * 0.88 + bigramBoost + trigramBoost;
    if (!best || total > best.score) {
      best = { topic: entry.topic, score: total };
    }
  }

  return best;
}

function trySolveSimpleMath(raw: string): string | null {
  const cleaned = raw
    .toLowerCase()
    .replace(/\bplus\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .replace(/\b(?:times|multiplied by|x)\b/g, '*')
    .replace(/\b(?:divided by|over)\b/g, '/');

  const match = cleaned.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;

  const a = Number(match[1]);
  const op = match[2];
  const b = Number(match[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

  if (op === '/' && b === 0) {
    return 'Nice try dividing by zero, but even my 0.53 millisecond engine refuses to break the universe.';
  }

  const result =
    op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  const formatted = Number.isInteger(result) ? String(result) : Number(result.toFixed(3)).toString();
  const opWord = op === '+' ? 'plus' : op === '-' ? 'minus' : op === '*' ? 'times' : 'divided by';
  return `${a} ${opWord} ${b} comes out to ${formatted}. Easy math.`;
}

function tryRunLiveSandboxCheck(raw: string): LocalLlmResponse | null {
  // Match explicit requests like: test "...", check "...", classify "...", is "..." toxic?
  const quoted = raw.match(/["'“”]([^"'“”]{2,140})["'“”]/);
  const explicitPrefix = raw.match(
    /^(?:test|check|scan|classify|moderate|rate|analyze|score)\s+(?:this\s*(?:comment|message|sentence|line)?\s*[:\-]?\s*)?(.{3,140})$/i
  );
  const isToxicWrap = raw.match(/^is\s+(.{3,120}?)\s+(?:toxic|hate|banter|safe|abusive|offensive)\??$/i);

  const candidate = (quoted?.[1] ?? explicitPrefix?.[1] ?? isToxicWrap?.[1] ?? '').trim();
  if (!candidate) return null;

  // Avoid catching generic questions like "check the roadmap" or "test my mic"
  const lowerCand = candidate.toLowerCase();
  if (
    /^(?:the\s+)?(?:roadmap|benchmark|benchmarks|slide|mic|microphone|voice|speed|latency|dataset|team|credits|architecture)$/.test(
      lowerCand
    )
  ) {
    return null;
  }

  const result = evaluateHinglishComment(candidate);
  const maskedNote =
    result.maskedText !== result.originalText
      ? ` Masked version becomes: ${result.maskedText}.`
      : '';

  const cleanVerdict = result.verdict
    .replace(/^C[0-3]:\s*/i, '')
    .toLowerCase()
    .replace(/\s*·\s*/g, ', ');

  return {
    reply: `Ran that through the live SENTINAL edge engine in ${result.latencyMs}. Verdict is ${result.tierClass} at ${result.toxicityPct}% toxicity — ${cleanVerdict}.${maskedNote}`,
    suggestedSlide: null,
    topicId: 'live_sandbox_eval',
    confidence: 0.96,
  };
}

function wantsNavigation(norm: string): boolean {
  return /\b(show|go|jump|open|take|move|switch|skip|navigate|bring|see|view)\b/.test(norm);
}

/**
 * Built-from-scratch local conversational intelligence core for the SENTINAL Orb.
 * Zero external APIs, zero quota failures, < 2ms local response latency.
 */
export function generateSentinalOrbReply(
  rawMessage: string,
  currentSlide: number,
  history: readonly OrbChatTurn[] = []
): LocalLlmResponse {
  const safeSlide = Math.max(0, Math.min(16, Math.round(currentSlide) || 0));
  const message = rawMessage.replace(/\s+/g, ' ').trim();
  const norm = normalizeRaw(message);
  const tokens = tokenize(message);
  const tokenSet = new Set(tokens);
  const rememberedName = extractUserName(message) ?? findRememberedName(history);
  const nameTag = rememberedName ? `, ${rememberedName}` : '';

  if (!norm) {
    return {
      reply: 'I am right here and listening. Ask me anything about SENTINAL, or just vibe and chat.',
      suggestedSlide: null,
      topicId: 'empty',
      confidence: 1,
    };
  }

  // 1. Live Hinglish Toxicity Test directly inside chat!
  const sandboxReply = tryRunLiveSandboxCheck(message);
  if (sandboxReply) return sandboxReply;

  // 2. Explicit Slide Number / Next / Previous Navigation
  const slideNumMatch = norm.match(/\b(?:slide|page|deck)\s*(?:number\s*)?(\d{1,2})\b/);
  if (slideNumMatch) {
    const requested = Number(slideNumMatch[1]);
    if (requested >= 1 && requested <= 17) {
      const targetIdx = requested - 1;
      const script = getOrbVoiceScript(targetIdx);
      return {
        reply: `Jumping straight to Slide ${script.folio}: ${script.headline}. ${script.beats[0]?.detail ?? ''}`.trim(),
        suggestedSlide: targetIdx,
        topicId: 'slide_jump',
        confidence: 0.99,
      };
    }
  }

  if (/\b(next slide|move on|go forward|next page|skip ahead)\b/.test(norm) || norm === 'next') {
    const nextIdx = Math.min(16, safeSlide + 1);
    const script = getOrbVoiceScript(nextIdx);
    return {
      reply:
        nextIdx === safeSlide
          ? `We are already on the finale, Slide 17. Want me to jump back to the intro or answer a question?`
          : `Moving to Slide ${script.folio}: ${script.headline}. ${script.beats[0]?.detail ?? ''}`.trim(),
      suggestedSlide: nextIdx === safeSlide ? null : nextIdx,
      topicId: 'slide_next',
      confidence: 0.98,
    };
  }

  if (/\b(previous slide|last slide|go back|back a slide|prev slide)\b/.test(norm) || norm === 'back') {
    const prevIdx = Math.max(0, safeSlide - 1);
    const script = getOrbVoiceScript(prevIdx);
    return {
      reply:
        prevIdx === safeSlide
          ? `We are already right at Slide 01, the opening stage.`
          : `Heading back to Slide ${script.folio}: ${script.headline}.`,
      suggestedSlide: prevIdx === safeSlide ? null : prevIdx,
      topicId: 'slide_prev',
      confidence: 0.98,
    };
  }

  if (/\b(this slide|current slide|explain this|summarize this|what slide|read this)\b/.test(norm)) {
    const script = getOrbVoiceScript(safeSlide);
    return {
      reply: `You are on Slide ${script.folio}, ${script.headline}. ${script.speech}`,
      suggestedSlide: null,
      topicId: 'explain_current_slide',
      confidence: 0.96,
    };
  }

  // 3. Name Introduction & Recall
  const introducedName = extractUserName(message);
  if (introducedName && !/\b(sentinal|benchmark|roadmap|slide|latency|dataset)\b/.test(norm)) {
    return {
      reply: `Nice to meet you, ${introducedName}! I am the SENTINAL Orb. Ask me anything about the project, test a Hinglish phrase, or just hang out and chat.`,
      suggestedSlide: null,
      topicId: 'name_intro',
      confidence: 0.96,
    };
  }

  if (/\b(what is my name|whats my name|do you know my name|remember my name|who am i)\b/.test(norm)) {
    return {
      reply: rememberedName
        ? `Easy, your name is ${rememberedName}. My memory stays locked in.`
        : `You have not told me your name yet! Drop a quick my name is and I will remember it for our whole chat.`,
      suggestedSlide: null,
      topicId: 'name_recall',
      confidence: 0.98,
    };
  }

  // 4. Math Solver
  const mathAnswer = trySolveSimpleMath(message);
  if (mathAnswer) {
    return {
      reply: mathAnswer,
      suggestedSlide: null,
      topicId: 'math',
      confidence: 0.96,
    };
  }

  // 5. Time & Date
  if (/\b(what time|current time|time is it|what day|todays date|what is the date)\b/.test(norm)) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const dayStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    return {
      reply: `Right now it is ${timeStr} on ${dayStr}. Always a solid time to talk SENTINAL.`,
      suggestedSlide: null,
      topicId: 'time_date',
      confidence: 0.95,
    };
  }

  // 6. Greetings & How-are-you checks
  const isHowAreYou =
    /\b(how are you|how r you|how you doing|hows your day|how is your day|how is it going|hows it going|how do you feel|kaise ho|kya haal|whats up|what is up|whats good|wyd|what are you doing)\b/.test(
      norm
    );
  const isPureGreeting =
    tokens.length <= 5 &&
    (tokenSet.has('hi') ||
      tokenSet.has('hey') ||
      tokenSet.has('hello') ||
      tokenSet.has('yo') ||
      tokenSet.has('hola') ||
      norm.includes('good morning') ||
      norm.includes('good afternoon') ||
      norm.includes('good evening'));

  if (isHowAreYou) {
    return {
      reply: pickFresh(
        [
          `Vibing at full 0.53 millisecond energy${nameTag}! Everything is running silky smooth on my end. How is your day going?`,
          `Honestly doing great${nameTag}, just floating here glowing pink and orange and waiting for good questions. How are you feeling today?`,
          `All good on the Intelligence Core side${nameTag}! Ready to chat, crack a joke, or break down SENTINAL whenever you are.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'vibe_check',
      confidence: 0.95,
    };
  }

  if (isPureGreeting) {
    return {
      reply: pickFresh(
        [
          `Yo${nameTag}! Great to hear from you. Want to talk about SENTINAL, test a Hinglish comment live, or just chill and chat?`,
          `Hey${nameTag}! The SENTINAL Orb is live and listening. What is on your mind right now?`,
          `Namaste and hey${nameTag}! Ask me anything about the deck, jump to any slide, or just say what is up.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'greeting',
      confidence: 0.95,
    };
  }

  // 7. Identity & Capabilities
  if (
    /\b(who are you|what are you|are you an ai|are you an llm|are you real|are you human|are you sentient|your name|about yourself|how do you work|what can you do|help me)\b/.test(
      norm
    ) &&
    !norm.includes('sentinal')
  ) {
    return {
      reply: pickFresh(
        [
          `I am the SENTINAL Intelligence Core, running my own built-in conversational engine right inside this app with zero external API lag. I can chat with you casually, answer any question about SENTINAL, jump slides, or run live Hinglish moderation checks.`,
          `Think of me as the voice of SENTINAL — a custom local conversational brain baked straight into the orb. Ask me about our 0.53 ms architecture, test any Hinglish sentence, tell me a joke request, or just have a normal convo.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'identity',
      confidence: 0.94,
    };
  }

  // 8. Jokes
  if (/\b(joke|funny|make me laugh|humor|comedy)\b/.test(norm)) {
    return {
      reply: pickFresh(JOKES, history, 1),
      suggestedSlide: null,
      topicId: 'joke',
      confidence: 0.95,
    };
  }

  // 9. User Emotions & Casual Small Talk
  if (
    /\b(im tired|i am tired|so tired|exhausted|sleepy|stressed|nervous|anxious|scared|overwhelmed|sad|down|bored)\b/.test(
      norm
    )
  ) {
    if (/\b(bored)\b/.test(norm)) {
      return {
        reply: `Say less${nameTag}, let us fix that boredom. Try throwing a spicy Hinglish sentence at me with the word test in front, or ask me for a joke!`,
        suggestedSlide: null,
        topicId: 'mood_bored',
        confidence: 0.92,
      };
    }
    if (/\b(nervous|anxious|scared|stressed|overwhelmed)\b/.test(norm)) {
      return {
        reply: `Take a slow breath${nameTag}, you have totally got this. If you are prepping to present SENTINAL, the numbers speak for themselves — 0.53 ms speed and 95.1% Macro F1. Want a quick 15-second practice pitch?`,
        suggestedSlide: null,
        topicId: 'mood_support',
        confidence: 0.93,
      };
    }
    return {
      reply: `Totally fair${nameTag}, grind days hit hard. Grab some water, take a quick breather, and let me do the talking for a bit if you want.`,
      suggestedSlide: null,
      topicId: 'mood_tired',
      confidence: 0.92,
    };
  }

  if (
    /\b(im good|i am good|doing good|doing great|im great|im fine|feeling great|all good|pretty good|im happy|im chill|just chilling|not much|same here|going well|going great)\b/.test(
      norm
    )
  ) {
    return {
      reply: pickFresh(
        [
          `Love to hear that${nameTag}! Keeping the good energy rolling. Want to dive into a slide, test a Hinglish comment, or just keep chatting?`,
          `Awesome vibe${nameTag}. Whenever you feel like it, ask me anything about SENTINAL or toss a random question my way.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'mood_positive',
      confidence: 0.92,
    };
  }

  // 10. Compliments & Playful Roasts
  if (
    /\b(youre cool|you are cool|awesome|amazing|smart|love this|love you|fire|sick|dope|impressive|nice voice|clean ui|good job|well done|brilliant)\b/.test(
      norm
    )
  ) {
    return {
      reply: pickFresh(
        [
          `Appreciate the love${nameTag}! Glow level just went up ten percent. What should we explore next?`,
          `Stop, you are going to make my shaders blush${nameTag}. Glad you are enjoying the vibe!`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'compliment',
      confidence: 0.92,
    };
  }

  if (/\b(shut up|youre dumb|you are dumb|stupid|trash|useless|bad bot|roast me|idiot)\b/.test(norm)) {
    if (norm.includes('roast me')) {
      return {
        reply: `You really asked a floating pink sphere to roast you? Bold move${nameTag}, I am classifying this as Class 0 friendly banter and letting you off with a warning.`,
        suggestedSlide: null,
        topicId: 'roast_playful',
        confidence: 0.93,
      };
    }
    return {
      reply: `Relax${nameTag}, SENTINAL just classified that as Class 0 friendly banter, not a ban. Still got love for you though — ask me something tougher.`,
      suggestedSlide: null,
      topicId: 'banter_defense',
      confidence: 0.93,
    };
  }

  // 11. Gratitude & Farewells
  if (/\b(thanks|thank you|appreciate it|cheers)\b/.test(norm)) {
    return {
      reply: pickFresh(
        [
          `Anytime${nameTag}! Happy to help whenever you need me.`,
          `No problem at all${nameTag}. Tap the mic again anytime you want to talk.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'thanks',
      confidence: 0.95,
    };
  }

  if (/\b(bye|goodbye|see you|see ya|later|peace out|good night|catch you later)\b/.test(norm)) {
    return {
      reply: pickFresh(
        [
          `Catch you later${nameTag}! Good luck crushing the SENTINAL showcase.`,
          `Peace out${nameTag}! I will be floating right here whenever you come back.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'farewell',
      confidence: 0.95,
    };
  }

  // 12. Multi-Turn Follow-up ("tell me more", "why?", "how?", "go deeper", "give me details")
  const isFollowUp =
    tokens.length <= 7 &&
    /\b(tell me more|more details|go deeper|explain more|elaborate|why|how does that work|how so|really|what else|and then|continue|keep going|give me numbers|practice pitch|yes|yeah|yep|sure|bet)\b/.test(
      norm
    );

  if (isFollowUp) {
    // If previous bot message offered a practice pitch
    const lastBot = [...history].reverse().find((t) => t.role === 'model')?.text ?? '';
    if (lastBot.includes('practice pitch') && /\b(yes|yeah|yep|sure|bet|practice pitch)\b/.test(norm)) {
      return {
        reply: `Here is your 15-second killer pitch: SENTINAL is an edge-first Hinglish cyberbullying shield that scores real hate in 0.53 milliseconds at 95.1% Macro F1 while cutting false banter bans by 84%, using a 120K-sample S-PRISM dataset and zero cloud GPU lag.`,
        suggestedSlide: 0,
        topicId: 'elevator_pitch',
        confidence: 0.95,
      };
    }

    const lastTopic = inferLastTopic(history);
    if (lastTopic) {
      return {
        reply: lastTopic.deepReply,
        suggestedSlide: wantsNavigation(norm) ? lastTopic.slideIndex : null,
        topicId: `${lastTopic.id}_deep`,
        confidence: 0.9,
      };
    }
  }

  // 13. Semantic TF-IDF + Character Trigram Retrieval over SENTINAL Knowledge Base
  const semanticMatch = scoreKnowledgeTopics(message);
  const navRequested = wantsNavigation(norm);

  if (semanticMatch && semanticMatch.score >= 0.14) {
    const { topic } = semanticMatch;
    const lastTopic = inferLastTopic(history);
    const useDeep = lastTopic?.id === topic.id;
    const replyText = useDeep
      ? topic.deepReply
      : pickFresh(topic.replies, history);

    // Trigger slide jump when user explicitly asks to see/show/jump, or matches a nav keyword with navigation intent
    const shouldJump =
      topic.slideIndex !== null &&
      (navRequested ||
        /\b(slide|deck|chart|table|matrix|sandbox|roadmap)\b/.test(norm));

    return {
      reply: replyText,
      suggestedSlide: shouldJump ? topic.slideIndex : null,
      topicId: topic.id,
      confidence: Math.min(0.99, Number(semanticMatch.score.toFixed(2))),
    };
  }

  // 14. Short conversational reactions ("lol", "haha", "nice", "wow", "okay", "got it", "true", "fr")
  if (
    tokens.length <= 4 &&
    /\b(lol|haha|hehe|nice|cool|wow|damn|crazy|wild|okay|ok|got it|makes sense|true|for real|no cap|valid|interesting|sweet|lit)\b/.test(
      norm
    )
  ) {
    const currentScript = ORB_SLIDE_SCRIPTS[safeSlide];
    return {
      reply: pickFresh(
        [
          `Right? Pretty wild stuff${nameTag}. Want to check out the benchmarks, jump to the next slide, or ask something else?`,
          `Facts${nameTag}. We are currently on Slide ${currentScript.folio}, ${currentScript.headline} — tell me where you want to go next!`,
          `No cap${nameTag}. Toss me another question anytime, or say test followed by a Hinglish phrase to see the live filter work.`,
        ],
        history
      ),
      suggestedSlide: null,
      topicId: 'reaction',
      confidence: 0.85,
    };
  }

  // 15. Graceful Open-Ended Conversational Fallback (reflects user's phrase naturally, zero errors)
  const keywords = contentTokens(tokens).slice(0, 3);
  const topicEcho = keywords.length > 0 ? keywords.join(' ') : 'that';
  return {
    reply: pickFresh(
      [
        `Interesting take on ${topicEcho}${nameTag}! My custom brain is tuned mostly for chill convo and everything inside SENTINAL — like our 0.53 ms speed, 95.1% Macro F1 benchmarks, S-PRISM dataset, or live Hinglish testing. What part are you most curious about?`,
        `Honestly, I love chatting about ${topicEcho}${nameTag}, though my main superpower is breaking down SENTINAL and testing Hinglish phrases live. Try asking how we beat mBERT, say show me the roadmap, or tell me a joke request!`,
        `Good question about ${topicEcho}${nameTag}. I run 100% locally right inside this orb without cloud APIs, so I shine brightest on everyday banter, quick math, live Hinglish moderation tests, and every detail of the SENTINAL project.`,
      ],
      history
    ),
    suggestedSlide: null,
    topicId: 'conversational_fallback',
    confidence: 0.55,
  };
}

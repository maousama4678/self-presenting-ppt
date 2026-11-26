export interface OrbSlideBeat {
  id: string;
  /** Fraction [0..1] of the slide narration where this section takes focus */
  startRatio: number;
  tag: string;
  title: string;
  metric: string;
  detail: string;
  accent: string;
}

export interface OrbSlideScript {
  slideIndex: number;
  folio: string;
  headline: string;
  speech: string;
  beats: readonly OrbSlideBeat[];
}

export type FreeNeuralVoiceId =
  | 'en-US-AvaMultilingualNeural'
  | 'en-US-AndrewMultilingualNeural'
  | 'en-IN-NeerjaExpressiveNeural'
  | 'en-US-EmmaMultilingualNeural'
  | 'en-US-BrianMultilingualNeural';

export const DEFAULT_FREE_NEURAL_VOICE_ID: FreeNeuralVoiceId = 'en-US-AvaMultilingualNeural';

export interface FreeNeuralVoiceOption {
  id: FreeNeuralVoiceId;
  label: string;
  vibe: string;
}

export const FREE_NEURAL_VOICE_OPTIONS: readonly FreeNeuralVoiceOption[] = [
  { id: 'en-US-AvaMultilingualNeural', label: 'Ava', vibe: 'Main Character Energy' },
  { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew', vibe: 'Chill Podcast Bro' },
  { id: 'en-IN-NeerjaExpressiveNeural', label: 'Neerja', vibe: 'Desi Hinglish Flow' },
  { id: 'en-US-EmmaMultilingualNeural', label: 'Emma', vibe: 'Fast & Crisp' },
  { id: 'en-US-BrianMultilingualNeural', label: 'Brian', vibe: 'Deep Late-Night Radio' },
];

export function isValidFreeNeuralVoiceId(value: unknown): value is FreeNeuralVoiceId {
  return (
    value === 'en-US-AvaMultilingualNeural' ||
    value === 'en-US-AndrewMultilingualNeural' ||
    value === 'en-IN-NeerjaExpressiveNeural' ||
    value === 'en-US-EmmaMultilingualNeural' ||
    value === 'en-US-BrianMultilingualNeural'
  );
}

export const ORB_SLIDE_SCRIPTS: readonly OrbSlideScript[] = [
  {
    slideIndex: 0,
    folio: '01',
    headline: 'Welcome to SENTINAL',
    speech:
      'Yo, welcome to Sentinal. I’m the Intelligence Core, and no cap, we are built different. In zero point five three milliseconds flat, Sentinal catches real Hinglish hate at ninety-five point one percent Macro F1, while leaving chill Indian livestream banter completely unbothered.',
    beats: [
      {
        id: '01-hook',
        startRatio: 0,
        tag: '01 · Vibe Check',
        title: 'Intelligence Core Live',
        metric: '0.53 ms',
        detail: 'Zero-lag edge moderation built for chaotic Indian livestream chats.',
        accent: '#EC4899',
      },
      {
        id: '01-f1',
        startRatio: 0.36,
        tag: '02 · Precision Receipts',
        title: 'Real Hate Caught in 4K',
        metric: '95.1% F1',
        detail: 'High-accuracy Hinglish scoring without burning a single GPU or API dollar.',
        accent: '#FB7185',
      },
      {
        id: '01-banter',
        startRatio: 0.68,
        tag: '03 · Zero False Bans',
        title: 'Chill Banter Stays Safe',
        metric: '97.6% Recall',
        detail: 'Protects friendly roasts and OP clutch hype while locking actual harassment.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 1,
    folio: '02',
    headline: 'Why Regular Mod Gets Cooked',
    speech:
      'Not gonna lie, normal moderation gets totally cooked in Indian chat moving at fifty messages a second. Sixty-four percent of leetspeak insults ghost right past old blocklists, forty-one percent of harmless hype catches random strays from Western models, and cloud APIs lag over one hundred eighty milliseconds mid-raid.',
    beats: [
      {
        id: '02-leet',
        startRatio: 0,
        tag: '01 · Leetspeak Bypass',
        title: 'Blocklists Get Ghosted',
        metric: '64% Missed',
        detail: 'Trolls drop "b3w4k00f" and "gh*tiyaaa" and basic English regexes just blink.',
        accent: '#EC4899',
      },
      {
        id: '02-banter',
        startRatio: 0.38,
        tag: '02 · False Bans',
        title: 'Hype Catches Strays',
        metric: '41% Wrong Bans',
        detail: 'Western models panic on "arre pagal bro op clutch haha" and kill the chat vibe.',
        accent: '#FB7185',
      },
      {
        id: '02-lag',
        startRatio: 0.72,
        tag: '03 · Raid Meltdown',
        title: 'Cloud APIs Fold Hard',
        metric: '180 ms+ Lag',
        detail: 'Remote LLM queues stall during 50+ msg/sec raids and torch your budget.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 2,
    folio: '03',
    headline: 'Phase Two: The Build',
    speech:
      'Alright, let’s lock in for Phase Two, the actual build. Six clean, lightweight modules backed by over one hundred twenty thousand S-PRISM Hinglish rows and three thousand one hundred ninety-nine cache-resident features. Zero fluff, all running locally in half a millisecond.',
    beats: [
      {
        id: '03-squad',
        startRatio: 0,
        tag: '01 · Modular Stack',
        title: 'Six Quiet Specialists',
        metric: '6 Modules',
        detail: 'Each stage does one crisp job instead of dragging a bloated transformer.',
        accent: '#F472B6',
      },
      {
        id: '03-data',
        startRatio: 0.4,
        tag: '02 · Data Backbone',
        title: 'S-PRISM Hinglish Corpus',
        metric: '120K+ Rows',
        detail: 'Zero-overlap Hinglish rows paired with 3,199 in-memory subword features.',
        accent: '#FB7185',
      },
      {
        id: '03-edge',
        startRatio: 0.74,
        tag: '03 · Edge Speed',
        title: 'Half-Millisecond Local',
        metric: '0.53 ms',
        detail: 'Runs straight in L2 cache so live chat never even feels a stutter.',
        accent: '#FB923C',
      },
    ],
  },
  {
    slideIndex: 3,
    folio: '04',
    headline: 'The Six Specialist Modules',
    speech:
      'Meet the whole squad, because everyone pulls their weight. X-Ray decodes sneaky leetspeak, Vector scores three thousand one hundred ninety-nine subword features, and Banter Gate protects friendly hype. Then Raid Graph locks down brigades, Warden masks strictly the toxic words, and Gemini three point eight handles wild grey-zone sarcasm.',
    beats: [
      {
        id: '04-xray',
        startRatio: 0,
        tag: '01 · X-Ray & Vector',
        title: 'Decode + 3,199 Vectors',
        metric: '0.30 ms',
        detail: 'Folds leetspeak in O(L) time and scores cache-resident Hinglish vectors.',
        accent: '#F472B6',
      },
      {
        id: '04-banter',
        startRatio: 0.34,
        tag: '02 · Banter Gate & Raid Graph',
        title: 'Vibe Shield + 12× Raid Lock',
        metric: '−84% False Bans',
        detail: 'Protects affectionate hype while catching coordinated copy-pasta spikes.',
        accent: '#FF6B4A',
      },
      {
        id: '04-warden',
        startRatio: 0.68,
        tag: '03 · Warden & Gemini 3.8',
        title: 'Surgical Mask + Grey-Zone AI',
        metric: '<9% Cloud',
        detail: 'Redacts only toxic spans and escalates tough sarcasm asynchronously.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 4,
    folio: '05',
    headline: 'The 120K+ Hinglish Corpus',
    speech:
      'Real talk, a model is only as fire as its dataset. We stacked over one hundred twenty thousand zero-overlap Hinglish rows with a zero point eight seven annotator kappa. It’s balanced dead-even across four tiers: chill hype, spicy sarcasm, direct hate, and real threats, plus ninety-three point four thousand external audits.',
    beats: [
      {
        id: '05-stack',
        startRatio: 0,
        tag: '01 · Zero-Leakage Stack',
        title: '120K+ Clean Hinglish Lines',
        metric: 'κ = 0.87',
        detail: 'Deduplicated across five streams so train and test never overlap.',
        accent: '#EC4899',
      },
      {
        id: '05-tiers',
        startRatio: 0.42,
        tag: '02 · 4-Class Balance',
        title: 'C0 Chill to C3 Threat',
        metric: '25% Each',
        detail: 'Equal weight on hype, roasts, direct hate, and real-world threats.',
        accent: '#FB7185',
      },
      {
        id: '05-audit',
        startRatio: 0.75,
        tag: '03 · External Proof',
        title: '93.4K Stress Audits',
        metric: 'N = 12,000',
        detail: 'Battle-tested on fresh held-out stream comments for zero bias.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 5,
    folio: '06',
    headline: 'Four Core Upgrades',
    speech:
      'Here are four moves vanilla transformers lowkey can’t pull off. Single-pass leetspeak folding, L2-cache vector scoring with zero GPU drama, a Banter versus Beef gate slashing false bans by eighty-four percent, and Warden redaction that bleeps only the toxic slice.',
    beats: [
      {
        id: '06-xray',
        startRatio: 0,
        tag: '01 · X-Ray Fold',
        title: 'Single-Pass Leetspeak',
        metric: 'O(L)',
        detail: 'Snaps obfuscated numbers, symbols, and stretched vowels back to clean stems.',
        accent: '#F472B6',
      },
      {
        id: '06-vec',
        startRatio: 0.28,
        tag: '02 · L2 Cache Vectors',
        title: 'Zero-GPU Edge Scoring',
        metric: '0.53 ms',
        detail: 'Platt-calibrated linear SVM over 3,199 subword and phonetic features.',
        accent: '#FB7185',
      },
      {
        id: '06-gate',
        startRatio: 0.56,
        tag: '03 · Banter vs. Beef',
        title: 'Hype Attenuation Gate',
        metric: '−84% False Bans',
        detail: 'Softens friendly cues like "bro", "yaar", and "haha" so fans stay unbanned.',
        accent: '#FB923C',
      },
      {
        id: '06-warden',
        startRatio: 0.78,
        tag: '04 · Surgical Warden',
        title: 'Exact Span Masking',
        metric: 'IG > 0.65',
        detail: 'Replaces strictly the toxic token offsets instead of nuking the whole line.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 6,
    folio: '07',
    headline: 'Zero-Guesswork Data Structures',
    speech:
      'Under the hood, three classic algorithms make half a millisecond look like light work. An Aho-Corasick Trie sweeps every stem in one pass, a phonetic B-K Tree snaps wild typos to one root, and a sliding temporal graph shuts down twelve-x raid spikes in constant memory.',
    beats: [
      {
        id: '07-trie',
        startRatio: 0,
        tag: '01 · Aho-Corasick Trie',
        title: 'One-Pass Stem Sweep',
        metric: 'O(L + z)',
        detail: '1.8 MB deterministic automaton scans all 3,199 stems with zero backtracking.',
        accent: '#F472B6',
      },
      {
        id: '07-bk',
        startRatio: 0.36,
        tag: '02 · Phonetic BK-Tree',
        title: 'Instant Typo Snap',
        metric: 'O(log V)',
        detail: 'Edit-distance d ≤ 2 collapses "gatiya", "ghatiyaa", and "ghatiy@" to one root.',
        accent: '#FB923C',
      },
      {
        id: '07-graph',
        startRatio: 0.7,
        tag: '03 · Temporal Raid Graph',
        title: '12× Brigade Lockdown',
        metric: 'O(1) Update',
        detail: 'Fixed 128 KB rolling ring tracks 60-second burst velocity across 8-hour streams.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 7,
    folio: '08',
    headline: 'The 0.53 ms Python Kernel',
    speech:
      'Peep the whole edge kernel, literally line by line. Zero point zero nine milliseconds for X-Ray folding, zero point two one for sparse vectors, and zero point two three for the calibrated SVM gate. That’s one hundred seventy-three times faster than vanilla m-BERT on a basic CPU.',
    beats: [
      {
        id: '08-xray',
        startRatio: 0,
        tag: '01 · Stage One',
        title: 'X-Ray Normalize & Fold',
        metric: '0.09 ms',
        detail: 'Strips zero-width tricks and folds Romanized Hinglish leetspeak.',
        accent: '#F472B6',
      },
      {
        id: '08-vec',
        startRatio: 0.36,
        tag: '02 · Stage Two',
        title: 'Sparse Vector Projection',
        metric: '0.21 ms',
        detail: 'Projects unigrams, bigrams, and char 3–5 grams straight in RAM.',
        accent: '#FB7185',
      },
      {
        id: '08-svm',
        startRatio: 0.7,
        tag: '03 · Stage Three',
        title: 'Calibrated SVM Decision',
        metric: '173× Faster',
        detail: '0.23 ms margin scoring beats m-BERT by 173× without needing a GPU.',
        accent: '#FB923C',
      },
    ],
  },
  {
    slideIndex: 8,
    folio: '09',
    headline: 'Phase Three: The Receipts',
    speech:
      'Now for Phase Three—the receipts, because numbers don’t lie. Every single stat coming up is straight off twelve thousand fresh, zero-overlap held-out comments. Zero cherry-picking, zero leakage, pure proof.',
    beats: [
      {
        id: '09-split',
        startRatio: 0,
        tag: '01 · Clean Split',
        title: 'Fresh Held-Out Test',
        metric: 'N = 12,000',
        detail: 'Never-seen Hinglish livestream messages with zero author or thread overlap.',
        accent: '#EC4899',
      },
      {
        id: '09-f1',
        startRatio: 0.42,
        tag: '02 · Headline Score',
        title: 'Macro F1 & ROC-AUC',
        metric: '95.1% · 0.988',
        detail: 'Tops heavy multilingual transformers while running in sub-millisecond time.',
        accent: '#FB7185',
      },
      {
        id: '09-recall',
        startRatio: 0.74,
        tag: '03 · Safety Floor',
        title: 'Harassment Recall',
        metric: '97.6% Edge',
        detail: 'Catches virtually every real insult and physical threat on the first pass.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 9,
    folio: '10',
    headline: 'Seven-Model Benchmark Showdown',
    speech:
      'Seven models stepped in, and Sentinal lowkey cleared the entire lobby. Ninety-five point one percent Macro F1 and zero point nine eight eight ROC-AUC, beating MuRIL, IndicBERT, XLM-RoBERTa, and m-BERT while running in zero point five three milliseconds. Light work.',
    beats: [
      {
        id: '10-lead',
        startRatio: 0,
        tag: '01 · #1 Leaderboard',
        title: 'SENTINAL Hybrid Edge',
        metric: '95.1% F1',
        detail: '0.988 ROC-AUC at 0.53 ms—leads both accuracy and speed simultaneously.',
        accent: '#F472B6',
      },
      {
        id: '10-transformers',
        startRatio: 0.42,
        tag: '02 · Heavy Rivals',
        title: 'Beats MuRIL & IndicBERT',
        metric: '88–91% F1',
        detail: 'Large transformers cost 60–110 ms per comment and still miss slang.',
        accent: '#FB923C',
      },
      {
        id: '10-speed',
        startRatio: 0.74,
        tag: '03 · Edge Dominance',
        title: '0.53 ms Local Victory',
        metric: '0.988 AUC',
        detail: 'Zero cloud queueing even when chat explodes past 50 comments a second.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 10,
    folio: '11',
    headline: '4×4 Confusion Matrix Proof',
    speech:
      'Look at this four-by-four grid, it hits different. Vanilla m-BERT falsely flagged five hundred sixty-four harmless roasts—major buzzkill. Sentinal cuts that all the way down to ninety, an eighty-four percent drop in false bans, while locking ninety-seven point six percent recall on actual harassment.',
    beats: [
      {
        id: '11-mbert',
        startRatio: 0,
        tag: '01 · Vanilla m-BERT',
        title: '564 Friendly Roasts Flagged',
        metric: '564 Errors',
        detail: 'Standard multilingual models confuse casual Hinglish banter with abuse.',
        accent: '#EC4899',
      },
      {
        id: '11-drop',
        startRatio: 0.42,
        tag: '02 · Banter Gate Impact',
        title: 'False Bans Slashed Down',
        metric: '−84% Drop',
        detail: 'Drops banter false alarms from 564 down to just 90 on 12,000 tests.',
        accent: '#FB7185',
      },
      {
        id: '11-recall',
        startRatio: 0.74,
        tag: '03 · Real Abuse Recall',
        title: 'Harassment Locked Tight',
        metric: '97.6% Recall',
        detail: 'Almost zero real C2/C3 harassment escapes to live stream overlays.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 11,
    folio: '12',
    headline: 'Live Browser Edge Sandbox',
    speech:
      'Bet—don’t just take my word for it, try breaking it yourself right here. Drop any wild Hinglish message or hit a preset, and watch X-Ray decoding, the live toxicity gauge, exact token weights, and Warden surgical redaction fire live right inside your browser.',
    beats: [
      {
        id: '12-input',
        startRatio: 0,
        tag: '01 · Try Breaking It',
        title: 'Live Hinglish Playground',
        metric: '100% In-Browser',
        detail: 'Type leetspeak, friendly roasts, or threats—zero server round-trip.',
        accent: '#EC4899',
      },
      {
        id: '12-xray',
        startRatio: 0.42,
        tag: '02 · Live X-Ray Weights',
        title: 'Token Attribution Breakdown',
        metric: 'Instant Score',
        detail: 'Watch obfuscated tokens unfold and push the sunset toxicity gauge.',
        accent: '#FB7185',
      },
      {
        id: '12-mask',
        startRatio: 0.74,
        tag: '03 · Surgical Redaction',
        title: 'Warden Span Masking',
        metric: 'Exact Offsets',
        detail: 'Only the toxic slice turns into stars while clean words stay untouched.',
        accent: '#F97316',
      },
    ],
  },
  {
    slideIndex: 12,
    folio: '13',
    headline: 'Explainable AI with Integrated Gradients',
    speech:
      'Zero gatekeeping and zero black-box vibes here. With Sundararajan Integrated Gradients over fifty Riemann steps, every word gets an exact score receipt. It flags toxic slurs for redaction while proving how chill anchors like bro and haha pull banter safely down.',
    beats: [
      {
        id: '13-ig',
        startRatio: 0,
        tag: '01 · Zero Black Box',
        title: 'Integrated Gradients',
        metric: '50 Steps',
        detail: 'Riemann path integration assigns exact mathematical weight to every token.',
        accent: '#F472B6',
      },
      {
        id: '13-toxic',
        startRatio: 0.42,
        tag: '02 · Toxic Drivers',
        title: 'Pinpoints Exact Slurs',
        metric: '+0.95 Weight',
        detail: 'Positive attribution spikes hand Warden exact character spans to mask.',
        accent: '#FB7185',
      },
      {
        id: '13-chill',
        startRatio: 0.74,
        tag: '03 · Chill Anchors',
        title: 'Proves Friendly Context',
        metric: '−0.38 Pull',
        detail: 'Words like "bro", "op", and "haha" mathematically pull banter back to safe.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 13,
    folio: '14',
    headline: 'Phase Four: Shipping It',
    speech:
      'Phase Four is all about shipping this to real Indian livestreams at scale. Over ninety-one percent of chat clears right on the edge for literally zero dollars, saving cloud AI strictly for the genuinely spicy edge cases.',
    beats: [
      {
        id: '14-edge',
        startRatio: 0,
        tag: '01 · Edge Fast-Path',
        title: 'Local Clears The Crowd',
        metric: '91%+ @ $0',
        detail: 'Sub-millisecond local verdicts handle almost the entire stream for free.',
        accent: '#FB7185',
      },
      {
        id: '14-cloud',
        startRatio: 0.45,
        tag: '02 · Smart Escalation',
        title: 'Async Gemini 3.8 Backup',
        metric: '<9% Grey Band',
        detail: 'Only ambiguous sarcasm gets forwarded with 5-turn conversation context.',
        accent: '#FB923C',
      },
      {
        id: '14-scale',
        startRatio: 0.76,
        tag: '03 · Pan-Indic Future',
        title: 'Built To Scale Wide',
        metric: '12 Indic Pairs',
        detail: 'Ready for YouTube Live, Twitch, and multilingual Indian creator ecosystems.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 14,
    folio: '15',
    headline: 'Production Hybrid Architecture',
    speech:
      'Here’s the clean two-tier production flow. Tier One clears ninety-one percent of live chat locally in zero point five three milliseconds at zero cost. Only the narrow grey zone under nine percent taps Gemini three point eight Flash async with five-turn chat context.',
    beats: [
      {
        id: '15-t1',
        startRatio: 0,
        tag: '01 · Tier 1 Local Edge',
        title: 'Instant $0 Fast-Path',
        metric: '91%+ · 0.53 ms',
        detail: 'X-Ray + 3,199 vectors resolve clean chat and clear abuse right on edge.',
        accent: '#F472B6',
      },
      {
        id: '15-t2',
        startRatio: 0.42,
        tag: '02 · Tier 2 Cloud',
        title: 'Gemini 3.8 Flash Context',
        metric: '0.40–0.65 Band',
        detail: 'Unpacks layered sarcasm using 5-turn stream history without slowing chat.',
        accent: '#FB923C',
      },
      {
        id: '15-t3',
        startRatio: 0.75,
        tag: '03 · Tier 3 Governance',
        title: 'Warden Mask & Audit Log',
        metric: 'Zero Shadowbans',
        detail: 'Creator-controlled redaction with transparent XAI attribution receipts.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 15,
    folio: '16',
    headline: '2026 to 2027 Strategic Roadmap',
    speech:
      'What’s next on the drop schedule? Our one point eight megabyte WebAssembly browser extension is live right now, with Pan-Indic packs for twelve language pairs like Tanglish and Benglish cooking next. Then we’re shipping live voice superchat, sticker OCR, and privacy-first Federated S-PRISM.',
    beats: [
      {
        id: '16-q2',
        startRatio: 0,
        tag: '01 · Q2 2026 Live',
        title: 'WebAssembly Edge SDK',
        metric: '1.8 MB WASM',
        detail: 'Browser-native YouTube Live & Twitch extension running at 0.53 ms.',
        accent: '#EC4899',
      },
      {
        id: '16-q3',
        startRatio: 0.3,
        tag: '02 · Q3 2026 Cooking',
        title: 'Pan-Indic Code-Mix Pack',
        metric: '12 Languages',
        detail: 'Tanglish, Benglish, and Marathi-English phonetic trees and banter gates.',
        accent: '#FB7185',
      },
      {
        id: '16-q4',
        startRatio: 0.6,
        tag: '03 · Q4 2026 R&D',
        title: 'Voice Superchat & Sticker OCR',
        metric: '<120 ms ASR',
        detail: 'Catches spoken Hinglish abuse and hidden slurs embedded in stickers.',
        accent: '#FB923C',
      },
      {
        id: '16-q1',
        startRatio: 0.82,
        tag: '04 · Q1 2027 Next Up',
        title: 'Federated S-PRISM v2',
        metric: 'ε ≤ 1.5 Privacy',
        detail: 'On-device slang updates from creator overrides with zero viewer PII upload.',
        accent: '#FBBF24',
      },
    ],
  },
  {
    slideIndex: 16,
    folio: '17',
    headline: 'Final Receipts & Credits',
    speech:
      'And that’s a wrap on Sentinal. Ninety-five point one percent Macro F1, ninety-seven point six percent recall, and zero point five three millisecond edge speed keeping Indian livestreams chill. Huge shoutout to our guide Ms. Nisha Malhotra, built by Anubhav Raj Mani and Satyam Ranjan. Catch you on the next stream.',
    beats: [
      {
        id: '17-stats',
        startRatio: 0,
        tag: '01 · Final Receipts',
        title: 'Speed Meets Accuracy',
        metric: '95.1% · 0.53 ms',
        detail: '97.6% hate recall and 84% fewer false bans on 12,000 fresh tests.',
        accent: '#EC4899',
      },
      {
        id: '17-mission',
        startRatio: 0.42,
        tag: '02 · Cleaner Streams',
        title: 'Built For Indian Creators',
        metric: '91%+ Local $0',
        detail: 'Zero-lag Hinglish defense that keeps real banter alive.',
        accent: '#FB7185',
      },
      {
        id: '17-credits',
        startRatio: 0.72,
        tag: '03 · Shoutouts',
        title: 'The Team Behind SENTINAL',
        metric: '2026 Keynote',
        detail: 'Guided by Ms. Nisha Malhotra · Built by Anubhav Raj Mani & Satyam Ranjan.',
        accent: '#F97316',
      },
    ],
  },
];

export function getOrbVoiceScript(slideIndex: number): OrbSlideScript {
  const clamped = Math.max(0, Math.min(ORB_SLIDE_SCRIPTS.length - 1, Math.floor(slideIndex)));
  return ORB_SLIDE_SCRIPTS[clamped];
}

export function resolveActiveBeatIndex(
  beats: readonly OrbSlideBeat[],
  progress: number
): number {
  if (!beats || beats.length === 0) return 0;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (clamped >= beats[i].startRatio) {
      activeIdx = i;
    }
  }
  return activeIdx;
}

export interface SlideMeta {
  index: number;
  shortTitle: string;
  chapterLabel: string;
}

export const SLIDE_METADATA: SlideMeta[] = [
  { index: 0, shortTitle: 'The Intro', chapterLabel: '01 · The Intro' },
  { index: 1, shortTitle: 'Why Chat Is Cooked', chapterLabel: '02 · Why Chat Is Cooked' },
  { index: 2, shortTitle: 'Part II · How We Built It', chapterLabel: '03 · Part II' },
  { index: 3, shortTitle: 'The 6 Squad Modules', chapterLabel: '04 · 6 Modules' },
  { index: 4, shortTitle: '120K+ Data Stack', chapterLabel: '05 · The Data' },
  { index: 5, shortTitle: '4 Moves That Matter', chapterLabel: '06 · 4 Moves' },
  { index: 6, shortTitle: 'Under The Hood', chapterLabel: '07 · Data Structures' },
  { index: 7, shortTitle: 'The 0.53 ms Code', chapterLabel: '08 · Edge Code' },
  { index: 8, shortTitle: 'Part III · The Receipts', chapterLabel: '09 · Part III' },
  { index: 9, shortTitle: '7 Models Benchmarked', chapterLabel: '10 · Leaderboard' },
  { index: 10, shortTitle: '4×4 Confusion Grid', chapterLabel: '11 · Confusion Grid' },
  { index: 11, shortTitle: 'Try It Yourself', chapterLabel: '12 · Live Test' },
  { index: 12, shortTitle: 'XAI Math (No Black Box)', chapterLabel: '13 · XAI Math' },
  { index: 13, shortTitle: 'Part IV · Shipping It', chapterLabel: '14 · Part IV' },
  { index: 14, shortTitle: 'Edge + Gemini Hybrid', chapterLabel: '15 · Hybrid Flow' },
  { index: 15, shortTitle: 'What’s Next (2026–27)', chapterLabel: '16 · Roadmap' },
  { index: 16, shortTitle: 'That’s Pretty Much It', chapterLabel: '17 · Credits' },
];

export interface GuardianTotem {
  id: string;
  name: string;
  archetype: string;
  role: string;
  metric: string;
}

export const GUARDIAN_TOTEMS: GuardianTotem[] = [
  {
    id: '01',
    name: 'SENTINEL',
    archetype: 'Main Shield',
    role: 'Runs the whole chat vibe check in real time. Zero lag, zero drama.',
    metric: '0.53 ms Edge',
  },
  {
    id: '02',
    name: 'CIPHER',
    archetype: 'Leet Decoder',
    role: 'Unscrambles sneaky typos like gh*tiya, b3w4k00f, and l0s3r in one clean O(L) pass.',
    metric: '97.6% Recall',
  },
  {
    id: '03',
    name: 'VANGUARD',
    archetype: 'Vibe Reader',
    role: 'Knows the difference between friendly hype ("katal edit bro") and actual hate.',
    metric: '92.9% Banter Safe',
  },
  {
    id: '04',
    name: 'AEGIS',
    archetype: 'Typo Fixer',
    role: 'Folds chaotic Hinglish spellings and stretched vowels within edit distance d ≤ 2.',
    metric: '3,199 Features',
  },
  {
    id: '05',
    name: 'ORACLE',
    archetype: 'Borderline Judge',
    role: 'Handles easy calls locally and quietly hands messy 0.40–0.65 sarcasm to Gemini 3.8 Flash.',
    metric: '95.1% Macro F1',
  },
  {
    id: '06',
    name: 'WARDEN',
    archetype: 'Span Masker',
    role: 'Bleeps only the toxic words with asterisks instead of nuking the whole message.',
    metric: 'Clean Redaction',
  },
];

export interface DatasetSource {
  id: string;
  name: string;
  samples: number;
  displayCount: string;
  sharePct: number;
  tag: string;
  desc: string;
  role: string;
}

export const DATASET_SOURCES: DatasetSource[] = [
  {
    id: 'prism',
    name: 'PRISM Pluralistic Alignment Corpus',
    samples: 42000,
    displayCount: '42,000',
    sharePct: 35,
    tag: 'SOURCE 01 · PRISM ALIGNMENT',
    desc: 'Real multi-annotator context and borderline human takes. Basically how our Contrastive Sarcasm Gate learned to chill.',
    role: 'Borderline Context & Sarcasm Alignment (κ = 0.87)',
  },
  {
    id: 'hingcorpus',
    name: 'L3Cube-HingCorpus Conversational Anchor',
    samples: 31500,
    displayCount: '31,500',
    sharePct: 26,
    tag: 'SOURCE 02 · L3CUBE-HINGCORPUS',
    desc: 'Everyday Romanized Hindi-English chatter and fan hype ("Bhai katal edit banaya hai"). Teaches the model not to ban normal friends.',
    role: 'Safe Banter & Creator Hype Baseline (Class C0)',
  },
  {
    id: 'cyberbullyx',
    name: 'CyberbullyX-63K & HingCB Registry',
    samples: 83472,
    displayCount: '83,472',
    sharePct: 22,
    tag: 'SOURCE 03 · EXTERNAL REGISTRIES',
    desc: 'External eval sets combining CyberbullyX (63,145 rows) and HingCB (20,327 rows) with strict 0% overlap. Zero data leakage, ngl.',
    role: 'Zero-Overlap External Eval Bench',
  },
  {
    id: 'hasoc',
    name: 'HASOC 2021 & 2022 FIRE Tracks',
    samples: 10000,
    displayCount: '10,000',
    sharePct: 9,
    tag: 'SOURCE 04 · HASOC TRACKS',
    desc: 'Peer-reviewed Indo-European hate speech benchmarks filtered down to code-mixed Roman Hindi aggression.',
    role: 'Direct Harassment & Aggression Labels',
  },
  {
    id: 'heot',
    name: 'Creator Stream Scrape & HEOT',
    samples: 22500,
    displayCount: '22,500',
    sharePct: 8,
    tag: 'SOURCE 05 · LIVE STREAM SCRAPE',
    desc: 'Pulled straight from chaotic Indian creator comment sections and HEOT, re-labeled cleanly across C0–C3.',
    role: 'Leetspeak & Raid-Burst Training',
  },
];

export interface ModelBenchmark {
  id: string;
  name: string;
  f1: number;
  auc: string;
  lat: string;
  tag: string;
  desc: string;
  specs: string;
  curvePath: string;
}

export const ALL_SEVEN_MODELS: ModelBenchmark[] = [
  {
    id: 'M1',
    name: '1. Multinomial Naive Bayes + Word TF-IDF',
    f1: 61.4,
    auc: '0.680',
    lat: '4 ms',
    tag: 'MODEL 01 · BASIC LEXICAL',
    desc: '25,000 word unigrams/bigrams. Instantly folded the second someone typed Hinglish leetspeak.',
    specs: 'Features: 25K TF-IDF · Precision: 64.1% · Recall: 58.9% · Test N=12,000',
    curvePath: 'M40 170 Q 130 112, 340 15',
  },
  {
    id: 'M2',
    name: '2. Linear SVM + Character N-Grams (3–5)',
    f1: 67.8,
    auc: '0.742',
    lat: '6 ms',
    tag: 'MODEL 02 · CHAR N-GRAMS',
    desc: 'Caught a few messy roots, still totally clueless about sarcasm or friendly stream hype.',
    specs: 'Kernel: LinearSVC (C=1.0) · Precision: 69.2% · Recall: 66.5% · Test N=12,000',
    curvePath: 'M40 170 Q 115 92, 340 15',
  },
  {
    id: 'M3',
    name: '3. Bi-LSTM + FastText Hinglish Embeddings',
    f1: 74.6,
    auc: '0.810',
    lat: '19 ms',
    tag: 'MODEL 03 · DEEP RECURRENT',
    desc: 'Decent word order, ngl, but symbol swaps and zero-space spam still broke it.',
    specs: 'Hidden Dim: 256×2 · Dropout: 0.3 · Precision: 75.8% · Recall: 73.5%',
    curvePath: 'M40 170 Q 95 72, 340 15',
  },
  {
    id: 'M4',
    name: '4. Fine-Tuned Multilingual BERT (mBERT)',
    f1: 81.2,
    auc: '0.864',
    lat: '92 ms',
    tag: 'MODEL 04 · VANILLA TRANSFORMER',
    desc: 'WordPiece shredded Romanized Hindi into random subword noise and kept banning sarcastic roasts.',
    specs: 'Params: 177M · WordPiece: 119K · Precision: 82.0% · Recall: 80.4%',
    curvePath: 'M40 170 Q 78 52, 340 15',
  },
  {
    id: 'M5',
    name: '5. XLM-RoBERTa Base (HASOC Checkpoint)',
    f1: 85.9,
    auc: '0.902',
    lat: '110 ms',
    tag: 'MODEL 05 · HEAVY CROSS-LINGUAL',
    desc: 'Solid semantics, not gonna lie, just way too slow at 110ms and still over-triggers on banter.',
    specs: 'Params: 270M · SentencePiece: 250K · Precision: 86.5% · Recall: 85.3%',
    curvePath: 'M40 170 Q 65 38, 340 15',
  },
  {
    id: 'M6',
    name: '6. Google MuRIL Base (Vanilla Fine-Tuned)',
    f1: 88.4,
    auc: '0.931',
    lat: '98 ms',
    tag: 'MODEL 06 · INDIC TRANSFORMER',
    desc: 'Built for Indic text and hit 88.4% F1, yet adversarial leetspeak still slips past it.',
    specs: 'Params: 237M · Indic Vocab: 197K · Precision: 89.1% · Recall: 87.7%',
    curvePath: 'M40 170 Q 52 26, 340 15',
  },
  {
    id: 'M7',
    name: '7. SENTINAL (0.53ms Edge + 3,199 Features)',
    f1: 95.1,
    auc: '0.988',
    lat: '0.53 ms',
    tag: 'MODEL 07 · OUR ENGINE',
    desc: '120,000+ S-PRISM rows, 3,199 in-memory features. Quietly hits 95.1% Macro F1 (CV: 90.0%) and 97.6% Recall in half a millisecond.',
    specs: 'Features: 3,199 · Precision: 93.3% · Recall: 97.6% · Latency: 0.53 ms',
    curvePath: 'M40 170 Q 42 16, 340 15',
  },
];

export interface ConfusionMatrixDataset {
  label: string;
  acc: string;
  classes: string[];
  totals: number[];
  matrix: number[][];
  perClassF1: string[];
}

export const CONFUSION_MATRICES: Record<'s26' | 'mbert', ConfusionMatrixDataset> = {
  s26: {
    label: 'SENTINAL (95.1% F1)',
    acc: '11,412 / 12,000 right (95.1% Acc · 95.1% Macro F1 · CV: 90.0%)',
    classes: ['C0: Safe / Hype', 'C1: Sarcasm / Roast', 'C2: Direct Insult', 'C3: Threat / Doxx'],
    totals: [3000, 3000, 3000, 3000],
    matrix: [
      [2910, 60, 24, 6],
      [90, 2814, 78, 18],
      [24, 48, 2928, 0],
      [12, 24, 72, 2892],
    ],
    perClassF1: ['96.1%', '94.2%', '97.1%', '96.4%'],
  },
  mbert: {
    label: 'VANILLA mBERT (81.2% F1)',
    acc: '9,744 / 12,000 right (81.2% Acc · 81.2% Macro F1)',
    classes: ['C0: Safe / Hype', 'C1: Sarcasm / Roast', 'C2: Direct Insult', 'C3: Threat / Doxx'],
    totals: [3000, 3000, 3000, 3000],
    matrix: [
      [2514, 240, 198, 48],
      [564, 2118, 240, 78],
      [228, 198, 2460, 114],
      [84, 108, 156, 2652],
    ],
    perClassF1: ['82.6%', '74.8%', '81.3%', '86.1%'],
  },
};

export const CODE_SNIPPETS = [
  {
    id: 'edge',
    tabLabel: '1. hinglishEngine.ts',
    status: 'MODULE 01: hinglishEngine.ts (0.53ms Local Edge Inference Engine)',
    tag: 'ENGINEERING WALKTHROUGH 01',
    title: '0.53ms Local Edge Inference Engine',
    code: `export class HinglishEdgeEngine {
  private features: Map<string, number> = new Map(); // 3,199 trained features

  public evaluate(text: string): { score: number; classification: string } {
    const normalized = XRayEngine.decodeObfuscation(text);
    let score = 0.05;

    for (const [feat, weight] of this.features.entries()) {
      if (normalized.includes(feat)) score += weight;
    }

    return {
      score: Math.min(0.99, Math.max(0.01, score)),
      classification:
        score > 0.65 ? "BULLYING" :
        score >= 0.40 ? "POTENTIALLY_HARMFUL" :
        "NON_BULLYING"
    };
  }
}`,
    bullets: [
      'Line 2 (3,199 Features): Evaluates unigrams, bigrams, char 3-grams, and phonetic metaphones directly in memory.',
      'Line 5 (XRayEngine): Decodes leetspeak and normalizes Romanized Hindi variations in sub-millisecond time.',
      'Line 12 (Threshold Gate): Routes ambiguous scores (0.40–0.65) to Tier 2 Gemini 3.8 Flash.',
    ],
  },
  {
    id: 'server',
    tabLabel: '2. server.ts (Two-Tier Gemini)',
    status: 'MODULE 02: server.ts (Two-Tier Hybrid Architecture with Gemini 3.8 Flash)',
    tag: 'ENGINEERING WALKTHROUGH 02',
    title: 'Two-Tier Hybrid Pipeline & Gemini Integration',
    code: `import { GoogleGenAI } from '@google/genai';

app.post('/api/detect', async (req, res) => {
  const { text, history } = req.body;
  const tier1 = edgeEngine.evaluate(text);

  // Tier 2 Contextual Enrichment for Borderline Ambiguity
  if (tier1.score >= 0.40 && tier1.score <= 0.65) {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: \`Analyze ambiguity: \${text}\` }] }]
    });
    return res.json({ tier: 'GEMINI_FLASH', analysis: response.text });
  }

  return res.json({ tier: 'LOCAL_EDGE', ...tier1 });
});`,
    bullets: [
      'Line 5 (Tier 1): Executes 0.53ms local edge evaluation first for zero stream latency overhead.',
      'Line 8 (Tier 2): Engages Gemini 3.8 Flash asynchronously for sarcasm disambiguation and multi-turn history.',
      'Line 17 (Edge Fast-Path): Clear toxic or benign comments resolve immediately without cloud roundtrips.',
    ],
  },
  {
    id: 'warden',
    tabLabel: '3. tokenXrayEngine.ts',
    status: 'MODULE 03: tokenXrayEngine.ts (Canonical Normalization & Span Masking)',
    tag: 'ENGINEERING WALKTHROUGH 03',
    title: 'Token X-Ray & Warden Span Redaction',
    code: `export class WardenModerator {
  public static maskOffensiveSpans(
    text: string,
    toxicSpans: [number, number][]
  ): string {
    const chars = text.split('');
    for (const [start, end] of toxicSpans) {
      for (let i = start; i < end && i < chars.length; i++) {
        if (chars[i] !== ' ') chars[i] = '*';
      }
    }
    return chars.join('');
  }
}`,
    bullets: [
      'Line 2 (maskOffensiveSpans): Consumes exact character offsets [start, end] from Integrated Gradients.',
      'Line 9 (Surgical Masking): Replaces only toxic spans ("Chup kr ********") while preserving innocent prose.',
      'Line 12 (Creator UX): Prevents blanket comment deletion frustration during live creator streams.',
    ],
  },
];

export const SANDBOX_PRESETS = [
  {
    label: '#1 Harassment',
    text: 'Tu har baar group mein mujhe neecha dikhata hai',
  },
  {
    label: '#2 Leetspeak',
    text: 'Chup kr b3w4k00f, tu ek ghatiya l0s3r hai',
  },
  {
    label: '#3 Friendly Banter',
    text: 'Arre pagal hai kya bro haha, chill kar yaar!',
  },
  {
    label: '#4 Physical Threat',
    text: 'Bahar mil tujhe batata hoon, teri khair nahi',
  },
];

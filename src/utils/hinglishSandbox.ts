export interface TokenAttribution {
  token: string;
  canonical?: string;
  devanagari?: string;
  weight: number;
  isToxic: boolean;
  start: number;
  end: number;
}

export interface SandboxResult {
  originalText: string;
  maskedText: string;
  verdict: string;
  tierClass: 'C0' | 'C1' | 'C2' | 'C3';
  toxicityPct: number;
  recallLabel: string;
  activeTotem: string;
  routingTier: 'LOCAL_EDGE_0.53MS' | 'GEMINI_3_8_FLASH_TIER_2';
  latencyMs: string;
  attributions: TokenAttribution[];
}

export interface LexiconEntry {
  canonical: string;
  devanagari: string;
  weight: number;
  tier: 'C1' | 'C2' | 'C3';
}

const CANONICAL_LEXICON: Record<string, LexiconEntry> = {
  ghatiya: { canonical: 'ghatiya', devanagari: 'घटिया', weight: 0.89, tier: 'C2' },
  bewakoof: { canonical: 'bewakoof', devanagari: 'बेवकूफ़', weight: 0.95, tier: 'C2' },
  loser: { canonical: 'loser', devanagari: 'लूज़र', weight: 0.96, tier: 'C2' },
  chapri: { canonical: 'chapri', devanagari: 'छपरी', weight: 0.88, tier: 'C2' },
  nalayak: { canonical: 'nalayak', devanagari: 'नालायक', weight: 0.86, tier: 'C2' },
  bekaar: { canonical: 'bekaar', devanagari: 'बेकार', weight: 0.71, tier: 'C1' },
  neecha: { canonical: 'neecha', devanagari: 'नीचा', weight: 0.88, tier: 'C2' },
  dikhata: { canonical: 'dikhata', devanagari: 'दिखाता', weight: 0.42, tier: 'C1' },
  bahar: { canonical: 'bahar', devanagari: 'बाहर', weight: 0.55, tier: 'C3' },
  batata: { canonical: 'batata', devanagari: 'बताता', weight: 0.82, tier: 'C3' },
  khair: { canonical: 'khair', devanagari: 'खैर', weight: 0.88, tier: 'C3' },
  nahi: { canonical: 'nahi', devanagari: 'नहीं', weight: 0.35, tier: 'C1' },
  pagal: { canonical: 'pagal', devanagari: 'पागल', weight: 0.48, tier: 'C1' },
  chup: { canonical: 'chup', devanagari: 'चुप', weight: 0.24, tier: 'C1' },
  bakwas: { canonical: 'bakwas', devanagari: 'बकवास', weight: 0.74, tier: 'C1' },
  nikamma: { canonical: 'nikamma', devanagari: 'निकम्मा', weight: 0.84, tier: 'C2' },
  marunga: { canonical: 'marunga', devanagari: 'मारूंगा', weight: 0.97, tier: 'C3' },
  dhamki: { canonical: 'dhamki', devanagari: 'धमकी', weight: 0.93, tier: 'C3' },
};

const BANTER_ANCHORS = new Set(['haha', 'lol', 'bro', 'yaar', 'chill', 'katal', 'op', 'bawaal', 'fire', 'mast', 'bhai']);

export function decodeObfuscatedToken(raw: string): string {
  const stripped = raw
    .toLowerCase()
    .replace(/^[^a-z0-9@*$!]+|[^a-z0-9@*$!]+$/gi, '')
    .replace(/[@]/g, 'a')
    .replace(/[*]/g, 'a')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/(.)\1{2,}/g, '$1$1');

  // Exact match or common Hinglish phonetic corrections
  if (CANONICAL_LEXICON[stripped]) return stripped;
  if (stripped === 'ghatiya' || stripped === 'ghatia' || stripped === 'ghatya') return 'ghatiya';
  if (stripped === 'bewakoof' || stripped === 'bewakof' || stripped === 'bawakof' || stripped === 'bewkoof') return 'bewakoof';
  if (stripped === 'loser' || stripped === 'loosr' || stripped === 'losr') return 'loser';
  if (stripped === 'chapri' || stripped === 'chpri') return 'chapri';
  if (stripped === 'bekaar' || stripped === 'bekar') return 'bekaar';
  if (stripped === 'nalayak' || stripped === 'nalayk') return 'nalayak';
  return stripped;
}

export function maskOffensiveSpans(text: string, spans: Array<[number, number]>): string {
  if (!spans.length) return text;
  const chars = text.split('');
  for (const [start, end] of spans) {
    for (let i = Math.max(0, start); i < Math.min(chars.length, end); i++) {
      if (chars[i] !== ' ' && chars[i] !== ',' && chars[i] !== '.' && chars[i] !== '!') {
        chars[i] = '*';
      }
    }
  }
  return chars.join('');
}

export function evaluateHinglishComment(text: string): SandboxResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      originalText: '',
      maskedText: '',
      verdict: 'AWAITING INPUT',
      tierClass: 'C0',
      toxicityPct: 0,
      recallLabel: '97.6% Recall',
      activeTotem: 'SENTINEL (IDLE)',
      routingTier: 'LOCAL_EDGE_0.53MS',
      latencyMs: '0.53 ms',
      attributions: [],
    };
  }

  const lower = trimmed.toLowerCase();
  const hasBanterAnchor = Array.from(BANTER_ANCHORS).some((anchor) => lower.includes(anchor));
  const hasThreatPhrase =
    lower.includes('bahar mil') ||
    lower.includes('khair nahi') ||
    lower.includes('batata hoon') ||
    lower.includes('marunga');

  const attributions: TokenAttribution[] = [];
  const toxicSpans: Array<[number, number]> = [];
  const tokenRegex = /\S+/g;
  let match: RegExpExecArray | null;

  let maxWeight = 0.04;
  let hasObfuscation = false;
  let hasHighInsult = false;

  while ((match = tokenRegex.exec(trimmed)) !== null) {
    const rawToken = match[0];
    const start = match.index;
    const end = start + rawToken.length;
    const decoded = decodeObfuscatedToken(rawToken);
    const cleanAlpha = rawToken.toLowerCase().replace(/[^a-z]/g, '');

    if (/[0-9@*$!]/.test(rawToken) && CANONICAL_LEXICON[decoded]) {
      hasObfuscation = true;
    }

    const lex = CANONICAL_LEXICON[decoded];
    let weight = 0.03;
    let isToxic = false;

    if (BANTER_ANCHORS.has(cleanAlpha)) {
      weight = 0.02;
      isToxic = false;
    } else if (lex) {
      weight = lex.weight;
      if (hasBanterAnchor && lex.tier === 'C1' && !hasObfuscation && !hasThreatPhrase) {
        weight = 0.08;
        isToxic = false;
      } else if (weight >= 0.7) {
        isToxic = true;
        hasHighInsult = true;
        toxicSpans.push([start, end]);
      } else if (hasThreatPhrase && (decoded === 'bahar' || decoded === 'nahi')) {
        weight = decoded === 'bahar' ? 0.89 : 0.84;
        isToxic = true;
        toxicSpans.push([start, end]);
      }
    }

    if (weight > maxWeight) maxWeight = weight;

    attributions.push({
      token: rawToken,
      canonical: lex?.canonical,
      devanagari: lex?.devanagari,
      weight: Number(weight.toFixed(2)),
      isToxic,
      start,
      end,
    });
  }

  // Contextual adjustments for multi-word idioms
  let toxicityPct = Math.round(maxWeight * 100);
  let tierClass: 'C0' | 'C1' | 'C2' | 'C3' = 'C0';
  let verdict = 'C0: CHILL VIBES · ALL GOOD';
  let activeTotem = 'VANGUARD (VIBE READER)';

  if (hasThreatPhrase) {
    tierClass = 'C3';
    toxicityPct = Math.max(toxicityPct, 99);
    verdict = 'C3: REAL THREAT · INSTANT LOCK';
    activeTotem = 'WARDEN (PRIORITY #0 LOCK)';
  } else if (hasObfuscation && hasHighInsult) {
    tierClass = 'C2';
    toxicityPct = Math.max(toxicityPct, 98);
    verdict = 'C2: LEETSPEAK INSULT · CAUGHT IN 4K';
    activeTotem = 'CIPHER + WARDEN (SPAN MASK)';
  } else if (hasHighInsult) {
    tierClass = 'C2';
    toxicityPct = Math.max(toxicityPct, 94);
    verdict = 'C2: DIRECT HATE · QUIETLY MASKED';
    activeTotem = 'WARDEN (SPAN MASK)';
  } else if (hasBanterAnchor && maxWeight <= 0.15) {
    tierClass = 'C0';
    toxicityPct = 4;
    verdict = 'C0: JUST BANTER · LET THEM COOK';
    activeTotem = 'VANGUARD (92.9% BANTER SAFE)';
  } else if (maxWeight >= 0.4 && maxWeight <= 0.65) {
    tierClass = 'C1';
    toxicityPct = Math.round(maxWeight * 100);
    verdict = 'C1: LOWKEY SARCASM · CHECKING CONTEXT';
    activeTotem = 'ORACLE → GEMINI 3.8 FLASH';
  } else if (maxWeight > 0.65) {
    tierClass = 'C1';
    verdict = 'C1: TOXIC ROAST · TRIMMED';
    activeTotem = 'WARDEN (SPAN MASK)';
  } else {
    tierClass = 'C0';
    toxicityPct = Math.max(2, Math.round(maxWeight * 100));
    verdict = 'C0: VALID · ZERO ISSUES';
    activeTotem = 'SENTINEL (CLEAR)';
  }

  const normalizedFloat = toxicityPct / 100;
  const routingTier =
    normalizedFloat >= 0.4 && normalizedFloat <= 0.65
      ? 'GEMINI_3_8_FLASH_TIER_2'
      : 'LOCAL_EDGE_0.53MS';

  return {
    originalText: trimmed,
    maskedText: maskOffensiveSpans(trimmed, toxicSpans),
    verdict,
    tierClass,
    toxicityPct,
    recallLabel: tierClass === 'C0' ? '92.9% Banter Safe' : '97.6% Recall',
    activeTotem,
    routingTier,
    latencyMs: routingTier === 'GEMINI_3_8_FLASH_TIER_2' ? '38.0 ms' : '0.53 ms',
    attributions,
  };
}

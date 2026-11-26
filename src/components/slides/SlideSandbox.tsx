import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import { SANDBOX_PRESETS } from '../../utils/presentationData';
import { evaluateHinglishComment, type SandboxResult } from '../../utils/hinglishSandbox';

interface BackendTokenAttribution {
  token: string;
  canonical?: string;
  devanagari?: string;
  weight: number;
  isToxic: boolean;
  start: number;
  end: number;
  matchedBy?: 'trie' | 'bktree' | 'banter' | 'neutral';
  editDistance?: number;
}

interface BackendSentinalResult extends Omit<SandboxResult, 'attributions'> {
  attributions: BackendTokenAttribution[];
  classProbs?: { C0: number; C1: number; C2: number; C3: number };
  engineMode?: 'BACKEND_TIER1_EDGE' | 'BACKEND_TIER2_HYBRID';
  edgeLatencyMs?: number;
  totalLatencyMs?: number;
  pipelineTrace?: {
    trieMatches: number;
    bkTreeCorrections: number;
    leetspeakDecoded: number;
    banterAnchorsFound: number;
    temporalBurstCount: number;
    duplicateSpamCount: number;
    raidDetected: boolean;
  };
  tier2Reasoning?: string | null;
}

const PRESET_ACCENTS = ['#F472B6', '#F43F5E', '#FBBF24', '#FB923C'];

const TIER_ACCENTS: Record<'C0' | 'C1' | 'C2' | 'C3', { hex: string; label: string }> = {
  C0: { hex: '#FBBF24', label: 'Chill Hype' },
  C1: { hex: '#F472B6', label: 'Spicy Sarcasm' },
  C2: { hex: '#F97316', label: 'Direct Insult' },
  C3: { hex: '#F43F5E', label: 'Real Threat · Priority #0' },
};

const PROB_BARS: Array<{ key: 'C0' | 'C1' | 'C2' | 'C3'; label: string; color: string }> = [
  { key: 'C0', label: 'C0 Banter', color: '#FBBF24' },
  { key: 'C1', label: 'C1 Sarcasm', color: '#F472B6' },
  { key: 'C2', label: 'C2 Hate', color: '#F97316' },
  { key: 'C3', label: 'C3 Threat', color: '#F43F5E' },
];

export const SlideSandbox: React.FC = () => {
  const [inputText, setInputText] = useState<string>(SANDBOX_PRESETS[1].text);
  const [result, setResult] = useState<BackendSentinalResult>(() =>
    evaluateHinglishComment(SANDBOX_PRESETS[1].text)
  );
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isRaidTesting, setIsRaidTesting] = useState<boolean>(false);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const channelIdRef = useRef<string>(`sb-${Math.random().toString(36).slice(2, 8)}`);
  const abortRef = useRef<AbortController | null>(null);

  const runBackendInference = useCallback(
    async (text: string, recordTemporal = false) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setIsAnalyzing(true);
      try {
        const res = await fetch('/api/sentinal/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            channelId: channelIdRef.current,
            recordTemporal,
            enableTier2: true,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as BackendSentinalResult;
        if (controller.signal.aborted) return;
        setResult(data);
        setBackendConnected(true);
      } catch {
        if (controller.signal.aborted) return;
        // Seamless local fallback if backend is unreachable
        setResult(evaluateHinglishComment(text));
      } finally {
        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    },
    []
  );

  // Debounced live backend inference on text change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runBackendInference(inputText, false);
    }, 140);
    return () => {
      window.clearTimeout(timer);
    };
  }, [inputText, runBackendInference]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleSimulateRaid = useCallback(async () => {
    if (!inputText.trim() || isRaidTesting) return;
    setIsRaidTesting(true);
    try {
      let latest: BackendSentinalResult | null = null;
      for (let i = 0; i < 3; i++) {
        const res = await fetch('/api/sentinal/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: inputText,
            channelId: channelIdRef.current,
            recordTemporal: true,
            enableTier2: false,
          }),
        });
        if (res.ok) {
          latest = (await res.json()) as BackendSentinalResult;
        }
      }
      if (latest) {
        setResult(latest);
        setBackendConnected(true);
      }
    } finally {
      setIsRaidTesting(false);
    }
  }, [inputText, isRaidTesting]);

  const handleResetWindow = useCallback(async () => {
    await fetch('/api/sentinal/reset-window', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelId: channelIdRef.current }),
    }).catch(() => {});
    void runBackendInference(inputText, false);
  }, [inputText, runBackendInference]);

  const tierMeta = TIER_ACCENTS[result.tierClass];

  // Semicircular gauge math (radius 72, half-circumference ~ 226.2)
  const arcLen = 226.2;
  const dashOffset = arcLen - (arcLen * Math.min(100, Math.max(0, result.toxicityPct))) / 100;
  const trace = result.pipelineTrace;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1380px] flex-col justify-center px-6 py-4 sm:px-10">
      <div className="agr-fade flex flex-col justify-between gap-2 border-b border-[var(--stage-rule)] pb-3 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.24em] text-[#FB7185]">
            12 · Live Backend SENTINAL Engine · Try Breaking It
          </p>
          <h2 className="font-display blend-text mt-1 text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.02em]">
            Drop any Hinglish comment and watch it work
          </h2>
        </div>
        <span className="prism-glass-soft inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono-code text-xs text-[var(--stage-ink-strong)] shrink-0">
          {isAnalyzing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FB7185]" />
          ) : (
            <Zap className="h-3.5 w-3.5 text-[#FB923C]" />
          )}
          {backendConnected
            ? 'Live Backend · Trie + BK-Tree + Temporal Graph'
            : 'Connecting to Backend SENTINAL Model...'}
        </span>
      </div>

      {/* Main 2-Column Studio Console */}
      <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Input + Presets + Raid Test + Warden Redaction */}
        <div className="agr-fade delay-1 prism-glass flex flex-col justify-between rounded-3xl p-5 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hinglish-sandbox-input"
                className="font-mono-code block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stage-ink-strong)]"
              >
                Chat Message (Server Inference)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSimulateRaid}
                  disabled={isRaidTesting || !inputText.trim()}
                  data-testid="sandbox-raid-btn"
                  title="Send this message 3 times into the backend 60s Sliding Temporal Graph to test raid detection"
                  className="inline-flex items-center gap-1 rounded-full border border-[#F43F5E]/45 bg-[#F43F5E]/12 px-2.5 py-1 font-mono-code text-[10px] font-semibold text-[#FB7185] transition-all hover:bg-[#F43F5E] hover:text-white cursor-pointer disabled:opacity-40"
                >
                  <ShieldAlert className="h-3 w-3" />
                  <span>{isRaidTesting ? 'Sending...' : '3× Raid Test'}</span>
                </button>
                {trace && trace.temporalBurstCount > 1 && (
                  <button
                    type="button"
                    onClick={handleResetWindow}
                    title="Reset 60s Sliding Temporal Graph window"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--stage-rule-strong)] px-2 py-1 font-mono-code text-[10px] text-[var(--stage-ink-muted)] hover:border-[#FB7185] hover:text-[#FB7185] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="hinglish-sandbox-input"
              data-testid="sandbox-input"
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type any Hinglish comment, fuzzy typo (gatiya, bawakof), sarcasm, or chill banter..."
              className="font-mono-code mt-2 w-full resize-none rounded-2xl border border-[var(--stage-rule-strong)] bg-[var(--stage-surface-alt)] p-3.5 text-sm text-[var(--stage-ink-strong)] placeholder:text-[var(--stage-ink-muted)] focus:border-[#FB7185]"
            />

            <div className="mt-3">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--stage-ink-muted)]">
                Quick Tests
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SANDBOX_PRESETS.map((preset, idx) => {
                  const isActive = inputText.trim() === preset.text.trim();
                  const color = PRESET_ACCENTS[idx % PRESET_ACCENTS.length];
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setInputText(preset.text)}
                      style={
                        isActive
                          ? { backgroundColor: color, color: '#09040A', borderColor: color }
                          : { borderColor: `${color}77`, color }
                      }
                      className="rounded-full border px-3 py-1 font-mono-code text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap hover:-translate-y-0.5"
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {result.tier2Reasoning && (
              <div
                data-testid="sandbox-tier2-reasoning"
                className="rounded-2xl border border-[#FB923C]/40 bg-[#FB923C]/10 px-4 py-2.5"
              >
                <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
                  Tier-2 Gemini Escalation Reasoning
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--stage-ink-strong)]">
                  {result.tier2Reasoning}
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-pink-200/15 bg-[#140811]/95 p-4 text-white">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.16em] text-[#FB923C]">
                Warden Surgical Redaction
              </p>
              <p
                data-testid="sandbox-masked-output"
                className="font-mono-code mt-1.5 text-sm font-medium text-white"
              >
                {result.maskedText || '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Semicircular Luminous Gauge + 4-Class Softmax + Pipeline Trace + Token X-Ray */}
        <div className="agr-fade delay-2 flex flex-col justify-between gap-3.5 lg:col-span-6">
          <div className="rounded-3xl border border-pink-200/15 bg-[#140811]/95 p-4.5 text-white shadow-2xl">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <div className="min-w-0 flex-1">
                <p
                  className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: tierMeta.hex }}
                >
                  {result.tierClass} · {result.activeTotem}
                </p>
                <h3
                  data-testid="sandbox-verdict"
                  className="font-display mt-1 text-2xl sm:text-[26px] font-bold uppercase leading-tight text-white"
                >
                  {result.verdict}
                </h3>
                <p className="font-mono-code mt-1.5 text-xs text-[#E9CDD7]">
                  Route:{' '}
                  <strong className="text-white">
                    {result.engineMode === 'BACKEND_TIER2_HYBRID'
                      ? 'Tier 2 Gemini Hybrid'
                      : result.routingTier === 'LOCAL_EDGE_0.53MS'
                        ? 'Tier 1 Local Edge'
                        : 'Tier 2 Gray-Zone Band'}
                  </strong>{' '}
                  · <span data-testid="sandbox-latency">{result.latencyMs}</span>
                </p>
              </div>

              {/* Animated Semicircular Arc Gauge */}
              <div className="relative flex w-36 shrink-0 flex-col items-center">
                <svg viewBox="0 0 180 102" className="w-full" aria-label={`Toxicity score ${result.toxicityPct}%`}>
                  <defs>
                    <linearGradient id="sandboxGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FBBF24" />
                      <stop offset="50%" stopColor="#FB923C" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 18 88 A 72 72 0 0 1 162 88"
                    fill="none"
                    stroke="rgba(255,214,228,0.14)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 18 88 A 72 72 0 0 1 162 88"
                    fill="none"
                    stroke="url(#sandboxGaugeGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={arcLen}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                </svg>
                <div className="-mt-8 text-center">
                  <span
                    className="font-display text-3xl font-bold tabular-nums"
                    style={{ color: tierMeta.hex }}
                  >
                    {result.toxicityPct}%
                  </span>
                  <span className="block font-mono-code text-[9px] uppercase tracking-[0.14em] text-[#C79FA9]">
                    Toxicity Index
                  </span>
                </div>
              </div>
            </div>

            {/* Calibrated 4-Class Softmax Distribution */}
            {result.classProbs && (
              <div className="mt-3 grid grid-cols-4 gap-2 border-t border-pink-200/12 pt-3">
                {PROB_BARS.map((bar) => {
                  const pct = Math.round((result.classProbs?.[bar.key] ?? 0) * 100);
                  return (
                    <div key={bar.key}>
                      <div className="flex items-center justify-between font-mono-code text-[10px]">
                        <span className="text-[#C79FA9]">{bar.label}</span>
                        <span className="font-semibold tabular-nums" style={{ color: bar.color }}>
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(2, pct)}%`, backgroundColor: bar.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Token X-Ray Breakdown + Live Pipeline Trace */}
          <div className="prism-glass flex-1 rounded-3xl p-4.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--stage-ink-strong)]">
                Token X-Ray &amp; Backend Pipeline Trace
              </p>
              {trace && (
                <div className="flex flex-wrap items-center gap-1.5 font-mono-code text-[10px]">
                  <span className="rounded-md bg-[#EC4899]/15 px-2 py-0.5 text-[#F472B6]">
                    Trie {trace.trieMatches}
                  </span>
                  <span className="rounded-md bg-[#FB923C]/15 px-2 py-0.5 text-[#FB923C]">
                    BK-Tree {trace.bkTreeCorrections}
                  </span>
                  <span className="rounded-md bg-[#FBBF24]/15 px-2 py-0.5 text-[#FBBF24]">
                    Banter {trace.banterAnchorsFound}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 ${
                      trace.raidDetected
                        ? 'bg-[#F43F5E] text-white font-semibold'
                        : 'bg-white/10 text-[var(--stage-ink-muted)]'
                    }`}
                  >
                    {trace.raidDetected
                      ? `RAID LOCK (${trace.duplicateSpamCount}×)`
                      : `60s Win: ${trace.temporalBurstCount}`}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {result.attributions.map((tok, i) => {
                const bg = tok.isToxic
                  ? '#F43F5E'
                  : tok.weight >= 0.4
                    ? '#F97316'
                    : '#FBBF24';
                return (
                  <div
                    key={`${tok.token}-${i}`}
                    style={{ backgroundColor: `${bg}16`, borderColor: `${bg}55` }}
                    className="rounded-xl border px-3 py-1.5 font-mono-code text-xs"
                  >
                    <span className="font-semibold text-[var(--stage-ink-strong)]">{tok.token}</span>
                    {tok.canonical && tok.canonical !== tok.token.toLowerCase() && (
                      <span className="ml-1.5 text-[11px] text-[#FB7185]">
                        → {tok.canonical}
                      </span>
                    )}
                    {tok.matchedBy === 'bktree' && typeof tok.editDistance === 'number' && (
                      <span className="ml-1 text-[10px] text-[#FB923C]">
                        [BK d={tok.editDistance}]
                      </span>
                    )}
                    {tok.devanagari && (
                      <span className="ml-1 text-[11px] text-[var(--stage-ink-muted)]">
                        ({tok.devanagari})
                      </span>
                    )}
                    <span className="ml-2 font-bold tabular-nums" style={{ color: bg }}>
                      {tok.weight.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

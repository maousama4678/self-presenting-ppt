import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Loader2,
  Mic,
  MicOff,
  Radio,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  FREE_NEURAL_VOICE_OPTIONS,
  FreeNeuralVoiceId,
} from '../utils/orbVoiceScripts';
import {
  OrbChatMessage,
  OrbConversationStatus,
} from '../hooks/useOrbConversation';

interface OrbTalkDockProps {
  isOpen: boolean;
  lightMode: boolean;
  status: OrbConversationStatus;
  messages: OrbChatMessage[];
  interimTranscript: string;
  handsFree: boolean;
  errorMessage: string | null;
  freeNeuralVoiceId: FreeNeuralVoiceId;
  onSelectVoice: (id: FreeNeuralVoiceId) => void;
  onToggleMic: () => void;
  onSendMessage: (text: string) => void;
  onToggleHandsFree: () => void;
  onClear: () => void;
  onClose: () => void;
}

const STARTER_PROMPTS = [
  'How fast is SENTINAL?',
  'Test "bhai tu pagal hai lol"',
  'Show me the roadmap',
  'Yo, how are you doing?',
];

export const OrbTalkDock: React.FC<OrbTalkDockProps> = ({
  isOpen,
  lightMode,
  status,
  messages,
  interimTranscript,
  handsFree,
  errorMessage,
  freeNeuralVoiceId,
  onSelectVoice,
  onToggleMic,
  onSendMessage,
  onToggleHandsFree,
  onClear,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages, interimTranscript, status]);

  if (!isOpen) return null;

  const isListening = status === 'listening';
  const isBusy = status === 'thinking' || status === 'transcribing';
  const isSpeaking = status === 'speaking';

  const panelCls = lightMode
    ? 'bg-[#FFFFFF]/96 border-[#9D174D]/14 text-[#1C0A12] shadow-[0_26px_60px_-24px_rgba(157,23,77,0.22)]'
    : 'bg-[#120610]/95 border-[#FFC6D4]/14 text-[#FFF8F6] shadow-[0_28px_68px_-24px_rgba(0,0,0,0.9)]';

  const mutedInk = lightMode ? 'text-[#7C4D5D]' : 'text-[#C29AA5]';
  const userBubbleCls =
    'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white';
  const orbBubbleCls = lightMode
    ? 'bg-[#FFF5F2] border border-[#9D174D]/12 text-[#2A111B]'
    : 'bg-[#1D0B18] border border-[#FFC6D4]/12 text-[#F8E2E8]';

  const statusLabel =
    isListening
      ? 'Listening to your mic...'
      : status === 'transcribing'
        ? 'Decoding speech...'
        : status === 'thinking'
          ? 'Warming up voice...'
          : isSpeaking
            ? 'Orb is speaking'
            : 'Ask about SENTINAL or just chat';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isBusy) return;
    setDraft('');
    onSendMessage(cleaned);
  };

  return (
    <aside
      aria-label="Talk to SENTINAL Orb"
      data-testid="orb-talk-dock"
      className="pointer-events-none fixed inset-x-0 top-[64px] bottom-[56px] z-40 flex items-center justify-end px-4 sm:px-8 lg:px-12"
    >
      <div
        className={`pointer-events-auto relative flex h-full max-h-[680px] w-full flex-col overflow-hidden rounded-[26px] border transition-colors lg:w-[48%] xl:w-[44%] ${panelCls}`}
      >
        {/* Top Sunset Spectrum Accent Line */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#EC4899] via-[#FB7185] to-[#F97316]"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--stage-rule)] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#FB7185] shrink-0" />
              <span className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.2em] prism-text-gradient">
                BUILT-IN ORB CORE
              </span>
              <span className={`font-mono-code text-[10px] truncate ${mutedInk}`}>
                · {statusLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleHandsFree}
              aria-pressed={handsFree}
              title="Auto-listen again right after the orb finishes speaking"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-code text-[10px] font-medium transition-all cursor-pointer ${
                handsFree
                  ? 'bg-[#FB7185]/20 text-[#FB7185]'
                  : `${mutedInk} hover:text-[var(--stage-ink-strong)]`
              }`}
            >
              <Radio className="h-3 w-3" />
              <span>Auto-Mic</span>
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${mutedInk} hover:text-[#FB7185]`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Talk to Orb"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--stage-rule)] transition-colors cursor-pointer ${mutedInk} hover:border-[#FB7185]/50 hover:text-[#FB7185]`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Voice Selection Strip */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--stage-rule)] px-5 py-2">
          <span className={`font-mono-code text-[10px] uppercase tracking-[0.14em] ${mutedInk}`}>
            Orb Voice
          </span>
          <div className="inline-flex items-center gap-0.5" role="group" aria-label="Orb reply voice">
            {FREE_NEURAL_VOICE_OPTIONS.map((opt) => {
              const active = opt.id === freeNeuralVoiceId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectVoice(opt.id)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white'
                      : `${mutedInk} hover:text-[var(--stage-ink-strong)]`
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conversation Feed */}
        <div
          data-scrollable="true"
          className="flex-1 space-y-3 overflow-y-auto px-5 py-4"
        >
          {messages.length === 0 && !interimTranscript ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-6">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899]/20 to-[#F97316]/25 text-[#FB7185]">
                <Volume2 className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 font-display text-lg font-bold tracking-tight">
                Talk directly to the SENTINAL Orb
              </h3>
              <p className={`mt-1.5 max-w-[340px] text-xs leading-relaxed ${mutedInk}`}>
                Tap the mic and ask anything about SENTINAL’s architecture, benchmarks, or just have a casual chat. The orb answers out loud.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    className={`rounded-full border border-[var(--stage-rule)] px-3 py-1.5 text-xs transition-all cursor-pointer hover:border-[#FB7185]/60 ${
                      lightMode
                        ? 'bg-[#FFF5F2] text-[#3B1A26]'
                        : 'bg-[#1D0B18] text-[#F5DEE4]'
                    }`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                      msg.role === 'user' ? userBubbleCls : orbBubbleCls
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'model' && typeof msg.suggestedSlide === 'number' && (
                      <span className="mt-1.5 inline-block font-mono-code text-[10px] uppercase tracking-[0.14em] text-[#FB923C]">
                        Jumped to Slide {String(msg.suggestedSlide + 1).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {interimTranscript && (
                <div className="flex justify-end">
                  <div className="max-w-[86%] rounded-2xl border border-[#FB7185]/45 bg-[#FB7185]/12 px-4 py-2 text-[13px] italic">
                    {interimTranscript}
                  </div>
                </div>
              )}

              {isBusy && (
                <div className="flex justify-start">
                  <div
                    className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs ${orbBubbleCls}`}
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FB7185]" />
                    <span>{status === 'transcribing' ? 'Transcribing voice...' : 'Synthesizing voice...'}</span>
                  </div>
                </div>
              )}
              <div ref={feedEndRef} />
            </>
          )}
        </div>

        {/* Error Line */}
        {errorMessage && (
          <div className="mx-5 mb-2 rounded-xl border border-[#F43F5E]/35 bg-[#F43F5E]/10 px-3 py-2 text-xs text-[#FB7185]">
            {errorMessage}
          </div>
        )}

        {/* Bottom Interactive Mic + Text Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[var(--stage-rule)] px-4 py-3"
        >
          <button
            type="button"
            onClick={onToggleMic}
            data-testid="orb-mic-btn"
            aria-pressed={isListening}
            aria-label={isListening ? 'Stop listening and send' : 'Start speaking with microphone'}
            title={isListening ? 'Tap to finish speaking' : 'Tap to speak via microphone'}
            className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all cursor-pointer ${
              isListening
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white shadow-[0_0_24px_-2px_rgba(236,72,153,0.85)] scale-105'
                : 'bg-gradient-to-r from-[#EC4899]/18 to-[#F97316]/22 text-[#FB7185] hover:from-[#EC4899] hover:to-[#F97316] hover:text-white'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={isListening ? 'Listening... tap mic when done' : 'Ask about SENTINAL or say hi...'}
            data-testid="orb-chat-input"
            className={`h-10 flex-1 rounded-full border border-[var(--stage-rule)] px-4 text-[13px] outline-none transition-colors focus:border-[#FB7185] ${
              lightMode
                ? 'bg-[#FFF5F2] text-[#1C0A12] placeholder:text-[#7C4D5D]/65'
                : 'bg-[#1A0915] text-[#FFF8F6] placeholder:text-[#C29AA5]/60'
            }`}
          />

          <button
            type="submit"
            disabled={!draft.trim() || isBusy}
            data-testid="orb-chat-send"
            aria-label="Send message to Orb"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all ${
              draft.trim() && !isBusy
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white hover:scale-105 cursor-pointer'
                : 'border border-[var(--stage-rule)] opacity-35 cursor-not-allowed'
            }`}
          >
            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </aside>
  );
};

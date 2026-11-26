import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PresentationChrome } from './components/PresentationChrome';
import { OverviewModal } from './components/OverviewModal';
import { IntelligenceCoreCanvas } from './components/IntelligenceCoreCanvas';
import { OrbVoiceHUD } from './components/OrbVoiceHUD';
import { OrbSplitStageOverlay } from './components/OrbSplitStageOverlay';
import { OrbTalkDock } from './components/OrbTalkDock';
import { OrbSyncContext } from './context/OrbSyncContext';
import { useOrbNarrator } from './hooks/useOrbNarrator';
import { useOrbConversation } from './hooks/useOrbConversation';
import { SlideCover } from './components/slides/SlideCover';
import { SlideCrisis } from './components/slides/SlideCrisis';
import { SlideSectionDivider } from './components/slides/SlideSectionDivider';
import { SlideTotems } from './components/slides/SlideTotems';
import { SlideCorpus } from './components/slides/SlideCorpus';
import { SlideBreakthroughs } from './components/slides/SlideBreakthroughs';
import { SlideDataStructures } from './components/slides/SlideDataStructures';
import { SlideCodeIDE } from './components/slides/SlideCodeIDE';
import { SlideModelsROC } from './components/slides/SlideModelsROC';
import { SlideConfusionMatrix } from './components/slides/SlideConfusionMatrix';
import { SlideSandbox } from './components/slides/SlideSandbox';
import { SlideXAI } from './components/slides/SlideXAI';
import { SlideArchitecture } from './components/slides/SlideArchitecture';
import { SlideRoadmap } from './components/slides/SlideRoadmap';
import { SlideConclusion } from './components/slides/SlideConclusion';
import {
  SLIDE_THEMES,
  getSlideTheme,
  getTransitionClassName,
  resolveSlideAtmosphere,
} from './utils/slideThemes';

const TOTAL_SLIDES = SLIDE_THEMES.length;

function playSubtleChime(enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.095);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 130);
  } catch {
    /* Audio context unavailable */
  }
}

export function App() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isOverviewOpen, setIsOverviewOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [creamMode, setCreamMode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [splitStage, setSplitStage] = useState<boolean>(false);
  const [isTalkOpen, setIsTalkOpen] = useState<boolean>(false);

  const wheelCooldownRef = useRef<number>(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex));
      setCurrentIndex((prev) => {
        if (prev !== clamped) {
          playSubtleChime(soundEnabled);
        }
        return clamped;
      });
    },
    [soundEnabled]
  );

  const handleNext = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [currentIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [currentIndex, goToSlide]);

  const orbNarrator = useOrbNarrator({
    currentSlide: currentIndex,
    totalSlides: TOTAL_SLIDES,
    onAdvanceSlide: handleNext,
  });

  const orbConversation = useOrbConversation({
    currentSlide: currentIndex,
    freeNeuralVoiceId: orbNarrator.freeNeuralVoiceId,
    speechEnergyRef: orbNarrator.speechEnergyRef,
    onNavigateSlide: goToSlide,
    onInterruptNarration: orbNarrator.stopVoice,
  });

  const handleToggleOrbTalk = useCallback(() => {
    setIsTalkOpen((prev) => {
      const next = !prev;
      if (next) {
        setSplitStage(false);
        orbNarrator.stopVoice();
      } else {
        orbConversation.stopAll();
      }
      return next;
    });
  }, [orbNarrator, orbConversation]);

  const handleToggleOrbVoice = useCallback(() => {
    setIsTalkOpen(false);
    orbConversation.stopAll();
    orbNarrator.toggleVoice();
  }, [orbConversation, orbNarrator]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleExportHtml = useCallback(() => {
    const link = document.createElement('a');
    link.href = '/sentinal_cinematic_keynote.html';
    link.download = 'SENTINAL_Intelligence_Core_Keynote.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape' && isOverviewOpen) {
        e.preventDefault();
        setIsOverviewOpen(false);
        return;
      }
      if (isEditing) return;

      if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setIsOverviewOpen((prev) => !prev);
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setCreamMode((prev) => !prev);
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
        return;
      }
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        handleToggleOrbVoice();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleOrbTalk();
        return;
      }
      if ((e.key === 's' || e.key === 'S') && orbNarrator.isVoiceActive) {
        e.preventDefault();
        setSplitStage((prev) => !prev);
        return;
      }
      if (isOverviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(TOTAL_SLIDES - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOverviewOpen,
    handleNext,
    handlePrev,
    goToSlide,
    handleToggleFullscreen,
    handleToggleOrbVoice,
    handleToggleOrbTalk,
    orbNarrator,
  ]);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (isOverviewOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('pre, textarea, [data-scrollable="true"]')) return;
      const now = Date.now();
      if (now - wheelCooldownRef.current < 580) return;
      if (Math.abs(e.deltaY) < 30) return;
      wheelCooldownRef.current = now;
      if (e.deltaY > 0) handleNext();
      else handlePrev();
    },
    [isOverviewOpen, handleNext, handlePrev]
  );

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (isOverviewOpen || touchStartXRef.current === null || touchStartYRef.current === null) {
        return;
      }
      const dx = e.changedTouches[0].clientX - touchStartXRef.current;
      const dy = e.changedTouches[0].clientY - touchStartYRef.current;
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) handleNext();
        else handlePrev();
      }
    },
    [isOverviewOpen, handleNext, handlePrev]
  );

  const activeTheme = getSlideTheme(currentIndex);
  const currentAtmosphere = resolveSlideAtmosphere(activeTheme, creamMode);

  const slides: React.ReactNode[] = [
    <SlideCover
      key="s01"
      onBegin={handleNext}
      onToggleVoice={handleToggleOrbVoice}
      isVoiceActive={orbNarrator.isVoiceActive}
      isActive={currentIndex === 0}
    />,
    <SlideCrisis key="s02" />,
    <SlideSectionDivider
      key="s03"
      folio="03"
      actLabel="Phase 02 · The Build"
      headline="Six quiet modules built to keep Hinglish chat unbothered."
      annotation="120,000+ S-PRISM rows, instant leetspeak decoding, and 3,199 in-memory features. Nothing flashy, just fast enough to actually keep up."
      metrics={[
        { label: 'Data Stack', value: '120,000+ S-PRISM', color: '#F472B6' },
        { label: 'In-Memory', value: '3,199 Vectors', color: '#FFE4E6' },
        { label: 'Edge Speed', value: '0.53 ms Local', color: '#FB923C' },
      ]}
      onContinue={handleNext}
    />,
    <SlideTotems key="s04" />,
    <SlideCorpus key="s05" />,
    <SlideBreakthroughs key="s06" />,
    <SlideDataStructures key="s07" />,
    <SlideCodeIDE key="s08" />,
    <SlideSectionDivider
      key="s09"
      folio="09"
      actLabel="Phase 03 · The Receipts"
      headline="Zero-overlap proof on 12,000 fresh comments."
      annotation="No cherry-picking, no data leaks. We ran seven models side by side, checked the 4×4 grid, tested live Hinglish chat, and showed the exact math."
      metrics={[
        { label: 'Held-Out Test', value: 'N = 12,000', color: '#EC4899' },
        { label: 'Macro F1 · AUC', value: '95.1% · 0.988', color: '#FFE4E6' },
        { label: 'Hate Recall', value: '97.6% Edge', color: '#F97316' },
      ]}
      onContinue={handleNext}
    />,
    <SlideModelsROC key="s10" />,
    <SlideConfusionMatrix key="s11" />,
    <SlideSandbox key="s12" />,
    <SlideXAI key="s13" />,
    <SlideSectionDivider
      key="s14"
      folio="14"
      actLabel="Phase 04 · Shipping It"
      headline="0.53 ms on the edge. Gemini 3.8 only when it’s actually needed."
      annotation="91%+ of chat clears locally for $0. The messy sarcastic stuff quietly goes async to Gemini 3.8 Flash, with Pan-Indic packs rolling out next."
      metrics={[
        { label: 'Local Fast-Path', value: '91%+ Edge', color: '#FB7185' },
        { label: 'Borderline Check', value: 'Gemini 3.8 Flash', color: '#FB923C' },
        { label: 'Next Up', value: '12 Indic Pairs', color: '#FBBF24' },
      ]}
      onContinue={handleNext}
    />,
    <SlideArchitecture key="s15" />,
    <SlideRoadmap key="s16" />,
    <SlideConclusion key="s17" onJump={goToSlide} />,
  ];

  const isSplitStageVisible = splitStage && orbNarrator.isVoiceActive && !isTalkOpen;
  const isOrbFocusStage = isSplitStageVisible || isTalkOpen;
  const isOrbActivelyAnimating = orbNarrator.isSpeaking || orbConversation.isOrbAnimated;

  const orbSyncValue = useMemo(
    () => ({
      isVoiceActive: orbNarrator.isVoiceActive,
      isSpeaking: orbNarrator.isSpeaking,
      currentSlide: currentIndex,
      activeBeatIndex: orbNarrator.activeBeatIndex,
      splitStage: isSplitStageVisible,
      jumpToBeat: orbNarrator.jumpToBeat,
    }),
    [
      orbNarrator.isVoiceActive,
      orbNarrator.isSpeaking,
      currentIndex,
      orbNarrator.activeBeatIndex,
      isSplitStageVisible,
      orbNarrator.jumpToBeat,
    ]
  );

  return (
    <OrbSyncContext.Provider value={orbSyncValue}>
      <div
        data-atmosphere={currentAtmosphere}
        data-light-mode={creamMode ? 'true' : 'false'}
        className="sunset-stage-bg relative h-screen w-screen overflow-hidden select-none text-[var(--stage-ink)] transition-colors duration-500"
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Live Fixed Fullscreen 3D WebGL Sunset Intelligence Core */}
        <IntelligenceCoreCanvas
          currentSlide={currentIndex}
          lightMode={creamMode}
          speechEnergyRef={orbNarrator.speechEnergyRef}
          isSpeaking={isOrbActivelyAnimating}
          splitStage={isOrbFocusStage}
        />

        <PresentationChrome
          currentSlide={currentIndex}
          totalSlides={TOTAL_SLIDES}
          theme={activeTheme}
          creamMode={creamMode}
          isFullscreen={isFullscreen}
          soundEnabled={soundEnabled}
          isVoiceActive={orbNarrator.isVoiceActive}
          isSpeaking={orbNarrator.isSpeaking}
          isTalkOpen={isTalkOpen}
          isTalkListening={orbConversation.status === 'listening'}
          onPrev={handlePrev}
          onNext={handleNext}
          onJump={goToSlide}
          onOpenOverview={() => setIsOverviewOpen(true)}
          onToggleCreamMode={() => setCreamMode((prev) => !prev)}
          onToggleFullscreen={handleToggleFullscreen}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onToggleOrbVoice={handleToggleOrbVoice}
          onToggleOrbTalk={handleToggleOrbTalk}
          onExportHtml={handleExportHtml}
        />

        <main
          className={`relative z-10 h-full w-full transition-opacity duration-350 ${
            isOrbFocusStage ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          {slides.map((slideNode, index) => {
            const slideTheme = getSlideTheme(index);
            const isActive = index === currentIndex;
            const isCover = index === 0;
            const resolvedAtmosphere = resolveSlideAtmosphere(slideTheme, creamMode);

            return (
              <section
                key={slideTheme.folio}
                data-slide-folio={slideTheme.folio}
                data-atmosphere={resolvedAtmosphere}
                data-slide-active={isActive ? 'true' : 'false'}
                aria-hidden={!isActive}
                className={`${getTransitionClassName(slideTheme, isActive)} ${
                  isCover ? '' : 'pt-[52px] pb-[44px]'
                }`}
              >
                {slideNode}
              </section>
            );
          })}
        </main>

        <OrbSplitStageOverlay
          isOpen={isSplitStageVisible}
          isSpeaking={orbNarrator.isSpeaking}
          script={orbNarrator.currentScript}
          activeBeatIndex={orbNarrator.activeBeatIndex}
          lightMode={creamMode}
          onJumpToBeat={orbNarrator.jumpToBeat}
          onClose={() => setSplitStage(false)}
          onNextSlide={handleNext}
        />

        <OrbTalkDock
          isOpen={isTalkOpen}
          lightMode={creamMode}
          status={orbConversation.status}
          messages={orbConversation.messages}
          interimTranscript={orbConversation.interimTranscript}
          handsFree={orbConversation.handsFree}
          errorMessage={orbConversation.errorMessage}
          freeNeuralVoiceId={orbNarrator.freeNeuralVoiceId}
          onSelectVoice={orbNarrator.setFreeNeuralVoiceId}
          onToggleMic={orbConversation.toggleMic}
          onSendMessage={orbConversation.sendMessage}
          onToggleHandsFree={orbConversation.toggleHandsFree}
          onClear={orbConversation.clearConversation}
          onClose={() => {
            orbConversation.stopAll();
            setIsTalkOpen(false);
          }}
        />

        <OrbVoiceHUD
          isVoiceActive={orbNarrator.isVoiceActive && !isTalkOpen}
          isSpeaking={orbNarrator.isSpeaking}
          isLoading={orbNarrator.isLoading}
          autoAdvance={orbNarrator.autoAdvance}
          splitStage={isSplitStageVisible}
          activeBeatIndex={orbNarrator.activeBeatIndex}
          freeNeuralVoiceId={orbNarrator.freeNeuralVoiceId}
          errorMessage={orbNarrator.errorMessage}
          script={orbNarrator.currentScript}
          lightMode={creamMode}
          onReplay={orbNarrator.replaySlide}
          onStop={() => {
            setSplitStage(false);
            orbNarrator.stopVoice();
          }}
          onJumpToBeat={orbNarrator.jumpToBeat}
          onToggleSplitStage={() => setSplitStage((prev) => !prev)}
          onSelectFreeNeuralVoice={orbNarrator.setFreeNeuralVoiceId}
          onToggleAutoAdvance={orbNarrator.toggleAutoAdvance}
        />

        <OverviewModal
          isOpen={isOverviewOpen}
          currentSlide={currentIndex}
          onClose={() => setIsOverviewOpen(false)}
          onSelectSlide={goToSlide}
        />
      </div>
    </OrbSyncContext.Provider>
  );
}

export default App;

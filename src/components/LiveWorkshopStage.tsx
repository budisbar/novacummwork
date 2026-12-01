import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Maximize2,
  Minimize2,
  QrCode,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  FINAL_QUESTION,
  FINAL_QUESTION_OPTIONS,
  FINAL_REVEAL_LABEL,
  FINAL_REVEAL_SOURCES,
  FINAL_REVEAL_TAKEAWAY,
  STORY_NODES,
  StoryEnding,
  StoryScene,
} from '../data/storyData';
import { getAvatarById } from '../data/avatars';
import type { ChoiceId, RoomSnapshot } from '../shared/workshopProtocol';
import { WellBeingHUD } from './WellBeingHUD';
import { CinemaPlayer } from './CinemaPlayer';

interface LiveWorkshopStageProps {
  room: RoomSnapshot;
  onOpenVoting: () => void;
  onCloseVoting: (fallbackChoice?: ChoiceId) => void;
  onManualChoose: (choiceId: ChoiceId) => void;
  onNextScene: () => void;
  onOpenFinalVote: () => void;
  onCloseFinalVote: () => void;
  onRevealFinalAnswer: () => void;
  onBackToEnding: () => void;
  onRestart: (toLobby?: boolean) => void;
}

const VERDICT_ACCENTS: Record<
  StoryEnding['outcomeKey'],
  { labelClass: string; borderClass: string; bgClass: string }
> = {
  fired: {
    labelClass: 'text-rose-300',
    borderClass: 'border-rose-400/55',
    bgClass: 'bg-rose-500/20',
  },
  recovered: {
    labelClass: 'text-sky-300',
    borderClass: 'border-sky-400/55',
    bgClass: 'bg-sky-500/20',
  },
  promoted: {
    labelClass: 'text-emerald-300',
    borderClass: 'border-emerald-400/55',
    bgClass: 'bg-emerald-500/20',
  },
  warning: {
    labelClass: 'text-amber-300',
    borderClass: 'border-amber-400/55',
    bgClass: 'bg-amber-500/20',
  },
};

export function LiveWorkshopStage({
  room,
  onOpenVoting,
  onCloseVoting,
  onManualChoose,
  onNextScene,
  onOpenFinalVote,
  onCloseFinalVote,
  onRevealFinalAnswer,
  onBackToEnding,
  onRestart,
}: LiveWorkshopStageProps) {
  const node = STORY_NODES[room.currentNodeId];
  const stageRef = useRef<HTMLElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const activeEndsAt =
    room.phase === 'voting'
      ? room.votingEndsAt
      : room.phase === 'ending' && room.finalQuestionStage === 'voting'
      ? room.finalVotingEndsAt
      : null;

  // Tick smoothly while any 20s voting countdown is running
  useEffect(() => {
    if (!activeEndsAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 150);
    return () => window.clearInterval(id);
  }, [activeEndsAt]);

  // Presenter keyboard controls:
  // - ArrowRight ALWAYS works (even if a button was just clicked!)
  // - Space / Enter work whenever focus isn't inside an input/textarea/select or button
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const isButtonFocused = target?.tagName === 'BUTTON';
      const isAdvanceKey =
        event.key === 'ArrowRight' ||
        (!isButtonFocused && (event.key === ' ' || event.key === 'Enter'));

      if (room.phase === 'watching' && isAdvanceKey) {
        event.preventDefault();
        onOpenVoting();
      } else if (room.phase === 'consequence' && isAdvanceKey) {
        event.preventDefault();
        onNextScene();
      } else if (room.phase === 'voting') {
        if (event.key === '1') {
          event.preventDefault();
          onManualChoose('option1');
        } else if (event.key === '2') {
          event.preventDefault();
          onManualChoose('option2');
        }
      } else if (room.phase === 'ending' && isAdvanceKey) {
        if (room.finalQuestionStage === 'hidden') {
          event.preventDefault();
          onOpenFinalVote();
        } else if (room.finalQuestionStage === 'results') {
          event.preventDefault();
          onRevealFinalAnswer();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    room.phase,
    room.finalQuestionStage,
    onOpenVoting,
    onNextScene,
    onManualChoose,
    onOpenFinalVote,
    onRevealFinalAnswer,
  ]);

  if (!node) return null;

  const fullscreenButton = (
    <button
      type="button"
      onClick={toggleFullscreen}
      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen projector mode'}
      className={`absolute bottom-4 right-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0B0D11]/70 text-white/80 backdrop-blur-md transition-opacity hover:bg-[#1B202B] hover:text-white ${
        isFullscreen ? 'opacity-0 hover:opacity-100 focus:opacity-100' : 'opacity-45 hover:opacity-100'
      }`}
    >
      {isFullscreen ? (
        <Minimize2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );

  const stageShellClass = `relative w-full overflow-hidden bg-black ${
    isFullscreen
      ? 'fixed inset-0 z-50 h-screen w-screen'
      : 'h-[calc(100vh-65px)] min-h-[560px]'
  }`;

  // ENDING VIEW (Conclusion Image + Final Question Vote -> Results -> Green Answer Reveal, Uninterrupted Fullscreen!)
  if (node.type === 'ending') {
    const accent = VERDICT_ACCENTS[node.outcomeKey];
    const stage = room.finalQuestionStage || 'hidden';
    const isFinalQuestionOpen = stage !== 'hidden';
    const isFinalVoting = stage === 'voting';
    const isFinalResults = stage === 'results';
    const isFinalReveal = stage === 'reveal';
    const totalFinalVotes = room.totalFinalVotes || 0;

    const finalRemainingMs = room.finalVotingEndsAt
      ? Math.max(0, room.finalVotingEndsAt - nowMs)
      : 0;
    const finalRemainingSec = Math.ceil(finalRemainingMs / 1000);
    const finalTimerPct =
      room.finalVotingEndsAt && room.finalVotingDurationSec > 0
        ? Math.max(
            0,
            Math.min(100, (finalRemainingMs / (room.finalVotingDurationSec * 1000)) * 100),
          )
        : 0;

    return (
      <section ref={stageRef} className={`${stageShellClass} flex flex-col`}>
        {/* Full-Bleed Conclusion Image Background with Very Slow Zoom */}
        <motion.div
          key={`ending-bg-${node.id}`}
          initial={{ scale: 1 }}
          animate={{ scale: 1.05 }}
          transition={{ duration: 30, ease: 'linear' }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <img
            src={node.image}
            alt={node.imageAlt}
            className={`h-full w-full object-cover object-center transition-[filter] duration-500 ${
              isFinalQuestionOpen ? 'brightness-[0.26]' : 'brightness-[0.72]'
            }`}
          />
        </motion.div>

        {/* Smooth Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 via-black/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#0B0D11] via-[#0B0D11]/75 to-transparent"
        />

        {/* Single Non-Scrolling Full-Height Content Layer */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between gap-3 px-6 py-4 sm:px-10 sm:py-5">
          {/* Top: Blended Stress & Promotion Bars + Clean Switcher */}
          <div className="flex flex-col gap-2.5">
            {!isFinalQuestionOpen && <WellBeingHUD stats={room.stats} />}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex rounded-xl border border-white/20 bg-[#0B0D11]/75 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={onBackToEnding}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    !isFinalQuestionOpen
                      ? 'bg-amber-400 text-[#0B0D11]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  1. Final Outcome
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isFinalQuestionOpen) onOpenFinalVote();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    isFinalQuestionOpen
                      ? 'bg-emerald-400 text-[#0B0D11]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  2. Final Question
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRestart(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#0B0D11]/75 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#1E232E] sm:text-sm"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  Lobby
                </button>
                <button
                  type="button"
                  onClick={() => onRestart(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-[#0B0D11] hover:bg-amber-300 sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Play Again
                </button>
              </div>
            </div>
          </div>

          {!isFinalQuestionOpen ? (
            <motion.div
              key="verdict-overlay"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-auto flex flex-col gap-4 pb-1"
            >
              <div>
                <p
                  style={{ fontSize: 'clamp(1.1rem, 2.8vh, 2rem)' }}
                  className="font-mono font-bold text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                >
                  {node.readinessLabel}
                </p>
                <h1
                  style={{ fontSize: 'clamp(2.2rem, 6.2vh, 4.6rem)' }}
                  className="mt-1 font-display font-bold leading-[1.08] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
                >
                  {node.verdictTitle}
                </h1>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
                <div
                  className={`flex items-center rounded-2xl border-2 px-5 py-4 backdrop-blur-md lg:col-span-5 ${accent.borderClass} ${accent.bgClass}`}
                >
                  <p
                    style={{ fontSize: 'clamp(1.15rem, 2.9vh, 2.05rem)' }}
                    className="font-bold leading-snug text-white"
                  >
                    <span className={`${accent.labelClass} mr-2`}>Lesson:</span>
                    {node.takeaway}
                  </p>
                </div>

                <div className="flex items-center rounded-2xl border border-white/25 bg-[#0B0D11]/85 px-5 py-4 backdrop-blur-md lg:col-span-4">
                  <p
                    style={{ fontSize: 'clamp(1.15rem, 2.9vh, 2.05rem)' }}
                    className="font-bold leading-snug text-white"
                  >
                    <span className="mr-2 text-amber-300">Question:</span>
                    {node.classQuestion}
                  </p>
                </div>

                <div className="flex lg:col-span-3">
                  <button
                    type="button"
                    onClick={onOpenFinalVote}
                    style={{ fontSize: 'clamp(1.15rem, 2.7vh, 1.85rem)' }}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-400 px-6 py-4 font-extrabold text-[#0B0D11] shadow-2xl transition-transform hover:scale-[1.02] hover:bg-emerald-300"
                  >
                    <Sparkles className="h-6 w-6 shrink-0" aria-hidden="true" />
                    Final Question
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="final-question-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-auto flex flex-col justify-between gap-5 rounded-3xl border-2 border-white/25 bg-[#0B0D11]/94 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
            >
              {/* Question Header + Vote Count / 20s Timer */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2
                  style={{ fontSize: 'clamp(1.85rem, 5.2vh, 3.8rem)' }}
                  className="max-w-[78%] font-display font-bold leading-[1.1] tracking-tight text-white"
                >
                  {FINAL_QUESTION}
                </h2>

                <div className="flex items-center gap-3 font-mono font-extrabold tabular-nums">
                  <span
                    style={{ fontSize: 'clamp(1.15rem, 2.9vh, 2.1rem)' }}
                    className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2 leading-none text-white"
                  >
                    {totalFinalVotes} {totalFinalVotes === 1 ? 'vote' : 'votes'}
                  </span>
                  {isFinalVoting && room.finalVotingEndsAt && (
                    <span
                      style={{ fontSize: 'clamp(1.3rem, 3.4vh, 2.5rem)' }}
                      className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 leading-none ${
                        finalRemainingSec <= 5
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-400 text-[#0B0D11]'
                      }`}
                    >
                      <Clock className="h-[0.95em] w-[0.95em]" aria-hidden="true" />
                      {finalRemainingSec}s
                    </span>
                  )}
                </div>
              </div>

              {/* 20s Countdown Bar (shown while voting) */}
              {isFinalVoting && (
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className={`h-full transition-[width] duration-150 ${
                      finalRemainingSec <= 5 ? 'bg-rose-400' : 'bg-amber-400'
                    }`}
                    style={{ width: `${room.finalVotingEndsAt ? finalTimerPct : 100}%` }}
                  />
                </div>
              )}

              {/* 3 Big Readable Option Cards Side by Side */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {FINAL_QUESTION_OPTIONS.map((option) => {
                  const count = room.finalVotes?.[option.id] ?? 0;
                  const pct =
                    totalFinalVotes > 0 ? Math.round((count / totalFinalVotes) * 100) : 0;
                  const votersForOpt = (room.participants || []).filter(
                    (p) => p.currentFinalVote === option.id,
                  );

                  const isWinnerReveal = isFinalReveal && option.isCorrect;
                  const isDimmedReveal = isFinalReveal && !option.isCorrect;

                  return (
                    <div
                      key={option.id}
                      className={`flex flex-col justify-between gap-4 rounded-3xl border-2 p-5 transition-all duration-300 sm:p-6 ${
                        isWinnerReveal
                          ? 'border-emerald-400 bg-emerald-500/20 shadow-2xl shadow-emerald-500/20'
                          : isDimmedReveal
                          ? 'border-white/10 bg-[#151922]/75 opacity-55'
                          : 'border-white/25 bg-[#151922]'
                      }`}
                    >
                      {/* Top Row: Large Number ("1" / "2" / "3") + Optional Green Label + Live Percentage */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            style={{
                              fontSize: 'clamp(1.5rem, 4vh, 3rem)',
                              height: 'clamp(2.7rem, 6vh, 4.4rem)',
                              width: 'clamp(2.7rem, 6vh, 4.4rem)',
                            }}
                            className={`inline-flex shrink-0 items-center justify-center rounded-2xl font-mono font-extrabold leading-none ${
                              isWinnerReveal
                                ? 'bg-emerald-400 text-[#0B0D11]'
                                : 'bg-white text-[#0B0D11]'
                            }`}
                          >
                            {option.keyHint}
                          </span>

                          {isWinnerReveal && (
                            <span
                              style={{ fontSize: 'clamp(0.9rem, 2.2vh, 1.5rem)' }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-1.5 font-bold leading-none text-[#0B0D11] shadow-md"
                            >
                              <CheckCircle2 className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />
                              {FINAL_REVEAL_LABEL}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2 font-mono tabular-nums">
                          <span
                            style={{ fontSize: 'clamp(1.9rem, 5vh, 3.6rem)' }}
                            className={`font-extrabold leading-none ${
                              isWinnerReveal ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {pct}%
                          </span>
                          <span
                            style={{ fontSize: 'clamp(0.95rem, 2.4vh, 1.65rem)' }}
                            className="font-bold leading-none text-white/90"
                          >
                            ({count})
                          </span>
                        </div>
                      </div>

                      {/* Large Bold Option Text */}
                      <p
                        style={{ fontSize: 'clamp(1.15rem, min(3.25vh, 1.85vw), 2.25rem)' }}
                        className="font-bold leading-[1.2] text-white"
                      >
                        {option.label}
                      </p>

                      {/* Live Voter Avatars + Thick Progress Bar */}
                      <div className="space-y-2.5">
                        {votersForOpt.length > 0 && (
                          <div className="flex items-center -space-x-2 overflow-hidden py-0.5">
                            {votersForOpt.slice(0, 10).map((v) => {
                              const av = getAvatarById(v.avatarId);
                              return (
                                <img
                                  key={v.clientId}
                                  src={av.svgDataUri}
                                  alt={av.name}
                                  className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0B0D11]"
                                />
                              );
                            })}
                            {votersForOpt.length > 10 && (
                              <span className="ml-3 inline-flex h-7 items-center rounded-full bg-white/20 px-2.5 font-mono text-xs font-bold text-white">
                                +{votersForOpt.length - 10}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isWinnerReveal ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Stage Control OR Big Answer Reveal Banner */}
              {isFinalVoting && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCloseFinalVote();
                    }}
                    style={{ fontSize: 'clamp(1rem, 2.4vh, 1.5rem)' }}
                    className="rounded-2xl bg-amber-400 px-6 py-3 font-bold text-[#0B0D11] shadow-lg transition-transform hover:scale-[1.02] hover:bg-amber-300"
                  >
                    Close vote now
                  </button>
                </div>
              )}

              {isFinalResults && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onRevealFinalAnswer();
                    }}
                    style={{ fontSize: 'clamp(1.05rem, 2.6vh, 1.7rem)' }}
                    className="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-400 px-7 py-3.5 font-extrabold text-[#0B0D11] shadow-xl transition-transform hover:scale-[1.02] hover:bg-emerald-300"
                  >
                    Reveal Answer
                    <ArrowRight className="h-[1.1em] w-[1.1em]" aria-hidden="true" />
                  </button>
                </div>
              )}

              {isFinalReveal && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl border-2 border-emerald-400/60 bg-emerald-500/15 px-6 py-4 text-center"
                >
                  <p
                    style={{ fontSize: 'clamp(1.45rem, 4vh, 2.9rem)' }}
                    className="font-display font-bold leading-snug text-white"
                  >
                    {FINAL_REVEAL_TAKEAWAY}
                  </p>
                  <p className="mt-2 font-sans text-xs font-medium text-slate-300 sm:text-sm">
                    {FINAL_REVEAL_SOURCES}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
        {fullscreenButton}
      </section>
    );
  }

  // ACTIVE SCENE VIEW (Full-bleed Auditorium Frame with HUD pinned on top of the image)
  const scene: StoryScene = node;
  const isHoldState = room.phase === 'voting' || room.phase === 'consequence';

  const remainingMs = room.votingEndsAt ? Math.max(0, room.votingEndsAt - nowMs) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const timerPct =
    room.votingEndsAt && room.votingDurationSec > 0
      ? Math.max(0, Math.min(100, (remainingMs / (room.votingDurationSec * 1000)) * 100))
      : 0;

  const pct1 = room.totalVotes > 0 ? Math.round((room.votes.option1 / room.totalVotes) * 100) : 0;
  const pct2 = room.totalVotes > 0 ? 100 - pct1 : 0;

  const winningChoice =
    room.phase === 'consequence' && room.lastResolution
      ? scene.choices.find((c) => c.id === room.lastResolution?.choiceId) || null
      : null;

  const nextIsEnding = Boolean(
    winningChoice && STORY_NODES[winningChoice.nextNodeId]?.type === 'ending',
  );

  const decisionOverlay =
    room.phase === 'voting' ? (
      <div className="flex w-full flex-col gap-5 rounded-3xl border-2 border-white/25 bg-[#0B0D11]/92 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        {/* Large High-Contrast Vote Question (6–8% of screen height, max 2 lines) + Large 20s Timer */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            style={{ fontSize: 'clamp(2rem, 6.6vh, 4.75rem)' }}
            className="line-clamp-2 max-w-[75%] font-display font-bold leading-[1.08] tracking-tight text-white"
          >
            {scene.promptQuestion}
          </h2>

          <div className="flex items-center gap-3 font-mono font-extrabold tabular-nums">
            <span
              style={{ fontSize: 'clamp(1.25rem, 3.2vh, 2.3rem)' }}
              className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2 leading-none text-white"
            >
              {room.totalVotes} {room.totalVotes === 1 ? 'vote' : 'votes'}
            </span>
            {room.votingEndsAt ? (
              <span
                style={{ fontSize: 'clamp(1.4rem, 3.8vh, 2.8rem)' }}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 leading-none ${
                  remainingSec <= 5
                    ? 'bg-rose-500 text-white'
                    : 'bg-amber-400 text-[#0B0D11]'
                }`}
              >
                <Clock className="h-[0.95em] w-[0.95em]" aria-hidden="true" />
                {remainingSec}s
              </span>
            ) : (
              <span
                style={{ fontSize: 'clamp(1.25rem, 3.2vh, 2.3rem)' }}
                className="rounded-2xl bg-amber-400 px-4 py-2 leading-none text-[#0B0D11]"
              >
                Time’s up
              </span>
            )}
          </div>
        </div>

        {/* Thick 20s Countdown Progress Bar */}
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className={`h-full transition-[width] duration-150 ${
              remainingSec <= 5 && room.votingEndsAt ? 'bg-rose-400' : 'bg-amber-400'
            }`}
            style={{ width: `${room.votingEndsAt ? timerPct : 100}%` }}
          />
        </div>

        {/* Two Large Option Cards Side by Side */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {scene.choices.map((choice, idx) => {
            const count = idx === 0 ? room.votes.option1 : room.votes.option2;
            const pct = idx === 0 ? pct1 : pct2;
            const isLeading =
              room.totalVotes > 0 &&
              ((idx === 0 && room.votes.option1 > room.votes.option2) ||
                (idx === 1 && room.votes.option2 > room.votes.option1));
            const votersForChoice = (room.participants || []).filter(
              (p) => p.currentVote === choice.id,
            );

            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onManualChoose(choice.id)}
                className={`flex flex-col justify-between gap-5 rounded-3xl border-2 p-6 text-left transition-all sm:p-7 ${
                  isLeading
                    ? 'border-amber-400 bg-amber-400/18 shadow-lg shadow-amber-400/10'
                    : 'border-white/25 bg-[#151922] hover:border-white/50'
                }`}
              >
                {/* Top Row: Giant Number Badge ("1" / "2") + Giant Live Vote Percentage */}
                <div className="flex items-center justify-between gap-4">
                  <span
                    style={{
                      fontSize: 'clamp(1.8rem, 4.8vh, 3.6rem)',
                      height: 'clamp(3rem, 7vh, 5rem)',
                      width: 'clamp(3rem, 7vh, 5rem)',
                    }}
                    className={`inline-flex shrink-0 items-center justify-center rounded-2xl font-mono font-extrabold leading-none ${
                      isLeading
                        ? 'bg-amber-400 text-[#0B0D11]'
                        : 'bg-white text-[#0B0D11]'
                    }`}
                  >
                    {choice.keyHint}
                  </span>

                  <div className="flex items-baseline gap-3 font-mono tabular-nums">
                    <span
                      style={{ fontSize: 'clamp(2.2rem, 5.8vh, 4.4rem)' }}
                      className="font-extrabold leading-none text-amber-300"
                    >
                      {pct}%
                    </span>
                    <span
                      style={{ fontSize: 'clamp(1.1rem, 2.8vh, 2rem)' }}
                      className="font-bold leading-none text-white/90"
                    >
                      ({count})
                    </span>
                  </div>
                </div>

                {/* Large Bold Option Text (4–5% of screen height, high-contrast white) */}
                <p
                  style={{ fontSize: 'clamp(1.4rem, min(4.3vh, 2.3vw), 3.1rem)' }}
                  className="font-bold leading-[1.18] text-white"
                >
                  {choice.shortLabel}
                </p>

                {/* Live Voter Avatars + Thick Vote Fill Bar */}
                <div className="space-y-3">
                  {votersForChoice.length > 0 && (
                    <div className="flex items-center -space-x-2 overflow-hidden py-0.5">
                      {votersForChoice.slice(0, 12).map((v) => {
                        const av = getAvatarById(v.avatarId);
                        return (
                          <img
                            key={v.clientId}
                            src={av.svgDataUri}
                            alt={av.name}
                            className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0B0D11]"
                          />
                        );
                      })}
                      {votersForChoice.length > 12 && (
                        <span className="ml-3 inline-flex h-8 items-center rounded-full bg-white/20 px-3 font-mono text-sm font-bold text-white">
                          +{votersForChoice.length - 12}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="h-4 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Close Vote Now Action */}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={room.totalVotes === 0}
            onClick={() => onCloseVoting()}
            style={{ fontSize: 'clamp(1rem, 2.4vh, 1.5rem)' }}
            className="rounded-2xl bg-amber-400 px-6 py-3 font-bold text-[#0B0D11] shadow-lg transition-transform hover:scale-[1.02] hover:bg-amber-300 disabled:opacity-40"
          >
            Close vote now
          </button>
        </div>
      </div>
    ) : room.phase === 'consequence' && winningChoice && room.lastResolution ? (
      <div className="rounded-3xl border-2 border-white/25 bg-[#0B0D11]/94 p-7 shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span
                style={{ fontSize: 'clamp(1.25rem, 3.2vh, 2.3rem)' }}
                className="rounded-2xl bg-amber-400 px-5 py-1.5 font-mono font-extrabold text-[#0B0D11]"
              >
                {room.lastResolution.wasTie
                  ? `Tie-Breaker · Option ${winningChoice.keyHint} Won`
                  : `Option ${winningChoice.keyHint} Won`}
              </span>
            </div>

            <h2
              style={{ fontSize: 'clamp(1.9rem, 5.2vh, 3.8rem)' }}
              className="font-display font-bold leading-[1.15] text-white"
            >
              {winningChoice.consequenceTitle}
            </h2>

            <p
              style={{ fontSize: 'clamp(1.3rem, 3.3vh, 2.35rem)' }}
              className="max-w-5xl font-semibold leading-snug text-white"
            >
              <span className="mr-2 font-bold text-amber-300">{winningChoice.insightLabel}:</span>
              {winningChoice.insightText}
            </p>
          </div>

          <button
            type="button"
            onClick={onNextScene}
            style={{ fontSize: 'clamp(1.15rem, 2.8vh, 1.85rem)' }}
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-2xl bg-amber-400 px-8 py-5 font-extrabold text-[#0B0D11] shadow-xl transition-transform hover:scale-[1.02] hover:bg-amber-300"
          >
            {nextIsEnding ? 'See Ending' : 'Next Scene'}
            <ArrowRight className="h-[1.1em] w-[1.1em]" aria-hidden="true" />
          </button>
        </div>
      </div>
    ) : null;

  return (
    <section ref={stageRef} className={stageShellClass}>
      <CinemaPlayer
        sceneId={scene.id}
        image={scene.image}
        imageAlt={scene.imageAlt}
        title={scene.title}
        actLabel={scene.actLabel}
        dayTime={`${scene.dayTime} · ${scene.location}`}
        atmosphere={scene.atmosphere}
        isDecisionHold={isHoldState}
        hudOverlay={
          <WellBeingHUD
            stats={room.stats}
            deltas={room.phase === 'consequence' && winningChoice ? winningChoice.effects : null}
          />
        }
        decisionOverlay={decisionOverlay}
      />
      {fullscreenButton}
    </section>
  );
}

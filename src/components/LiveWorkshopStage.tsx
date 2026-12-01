import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  QrCode,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  STORY_NODES,
  StoryEnding,
  StoryScene,
  WELLBEING_PLEDGES,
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
  onRestart,
}: LiveWorkshopStageProps) {
  const node = STORY_NODES[room.currentNodeId];
  const [endingTab, setEndingTab] = useState<'verdict' | 'pledge'>('verdict');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Tick smoothly while the 20s voting countdown is running
  useEffect(() => {
    if (room.phase !== 'voting' || !room.votingEndsAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 150);
    return () => window.clearInterval(id);
  }, [room.phase, room.votingEndsAt]);

  // Reset ending tab whenever a new ending is entered
  useEffect(() => {
    if (room.phase === 'ending') {
      setEndingTab('verdict');
    }
  }, [room.phase, room.currentNodeId]);

  // Presenter keyboard controls:
  // - Scene screen (watching): Space or ArrowRight opens the 20s vote
  // - After vote (consequence): Space or ArrowRight advances to next scene or ending
  // - Voting screen: 1/2 manual fallback; timer or "Close vote now" closes the vote
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) return;

      if (
        room.phase === 'watching' &&
        (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'Enter')
      ) {
        event.preventDefault();
        onOpenVoting();
      } else if (
        room.phase === 'consequence' &&
        (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'Enter')
      ) {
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
      } else if (
        room.phase === 'ending' &&
        endingTab === 'verdict' &&
        (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'Enter')
      ) {
        event.preventDefault();
        setEndingTab('pledge');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [room.phase, endingTab, onOpenVoting, onNextScene, onManualChoose]);

  if (!node) return null;

  // ENDING VIEW (Fits 100% inside one viewport with zero scrolling — conclusion image + immediate Wellbeing Vote button!)
  if (node.type === 'ending') {
    const accent = VERDICT_ACCENTS[node.outcomeKey];
    const totalPledges = room.totalPledges || 0;

    return (
      <section className="relative flex h-[calc(100vh-65px)] min-h-[560px] w-full flex-col overflow-hidden bg-black">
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
              endingTab === 'pledge' ? 'brightness-[0.28]' : 'brightness-[0.72]'
            }`}
          />
        </motion.div>

        {/* Smooth Scrims for Back-Row Readability */}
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
          {/* Top: Blended Transparent Stress & Promotion Bars + Clean Top Actions */}
          <div className="flex flex-col gap-3">
            <WellBeingHUD stats={room.stats} />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex rounded-xl border border-white/20 bg-[#0B0D11]/75 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setEndingTab('verdict')}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    endingTab === 'verdict'
                      ? 'bg-amber-400 text-[#0B0D11]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  1. Final Outcome
                </button>
                <button
                  type="button"
                  onClick={() => setEndingTab('pledge')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    endingTab === 'pledge'
                      ? 'bg-emerald-400 text-[#0B0D11]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  2. Wellbeing Vote ({totalPledges})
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

          {endingTab === 'verdict' ? (
            <motion.div
              key="verdict-overlay"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-auto flex flex-col gap-4 pb-1"
            >
              {/* Conclusion Title + Status Right Over the Ending Image */}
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

              {/* Compact High-Contrast Row: Lesson + Question + Immediate Wellbeing Vote CTA (Zero Scrolling!) */}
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
                    onClick={() => setEndingTab('pledge')}
                    style={{ fontSize: 'clamp(1.15rem, 2.7vh, 1.85rem)' }}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-400 px-6 py-4 font-extrabold text-[#0B0D11] shadow-2xl transition-transform hover:scale-[1.02] hover:bg-emerald-300"
                  >
                    <Sparkles className="h-6 w-6 shrink-0" aria-hidden="true" />
                    Wellbeing Vote
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="pledge-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-auto flex flex-col justify-between gap-6 rounded-3xl border-2 border-emerald-400/45 bg-[#0B0D11]/92 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
                <h2
                  style={{ fontSize: 'clamp(1.9rem, 5.5vh, 4rem)' }}
                  className="font-display font-bold leading-tight text-white"
                >
                  Which tool would you use first?
                </h2>

                <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2 font-mono">
                  <span
                    style={{ fontSize: 'clamp(1.5rem, 3.8vh, 2.8rem)' }}
                    className="font-extrabold text-emerald-300 tabular-nums"
                  >
                    {totalPledges}
                  </span>
                  <span
                    style={{ fontSize: 'clamp(1.05rem, 2.4vh, 1.65rem)' }}
                    className="ml-2 font-semibold text-white"
                  >
                    votes
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {WELLBEING_PLEDGES.map((pledge) => {
                  const count = room.pledges?.[pledge.id] ?? 0;
                  const pct = totalPledges > 0 ? Math.round((count / totalPledges) * 100) : 0;

                  return (
                    <div
                      key={pledge.id}
                      className="flex flex-col justify-between gap-5 rounded-3xl border-2 border-white/20 bg-[#171A21] p-5 sm:p-6"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            style={{ fontSize: 'clamp(0.95rem, 2.3vh, 1.55rem)' }}
                            className="rounded-xl bg-amber-400 px-3 py-1 font-mono font-extrabold text-[#0B0D11]"
                          >
                            {pledge.code}
                          </span>
                          <span
                            style={{ fontSize: 'clamp(1.9rem, 5vh, 3.6rem)' }}
                            className="font-mono font-extrabold leading-none text-emerald-300 tabular-nums"
                          >
                            {pct}%
                          </span>
                        </div>
                        <h3
                          style={{ fontSize: 'clamp(1.3rem, min(3.8vh, 2.1vw), 2.5rem)' }}
                          className="font-display font-bold leading-tight text-white"
                        >
                          {pledge.title}
                        </h3>
                      </div>

                      <div className="space-y-2.5">
                        <p
                          style={{ fontSize: 'clamp(1rem, 2.4vh, 1.65rem)' }}
                          className="font-mono font-bold text-emerald-300 tabular-nums"
                        >
                          {count} {count === 1 ? 'vote' : 'votes'}
                        </p>
                        <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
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
            {room.votingEndsAt && (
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

        {/* Clean Close Vote Now Action (No small grey clutter) */}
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
            {/* Large Winning Option Pill */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                style={{ fontSize: 'clamp(1.25rem, 3.2vh, 2.3rem)' }}
                className="rounded-2xl bg-amber-400 px-5 py-1.5 font-mono font-extrabold text-[#0B0D11]"
              >
                Option {winningChoice.keyHint} Won
              </span>
            </div>

            {/* Large Bold One-Line Summary */}
            <h2
              style={{ fontSize: 'clamp(1.9rem, 5.2vh, 3.8rem)' }}
              className="font-display font-bold leading-[1.15] text-white"
            >
              {winningChoice.consequenceTitle}
            </h2>

            {/* Large High-Contrast Lesson */}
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
    <section className="w-full">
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
    </section>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Mic,
  QrCode,
  RotateCcw,
  Sparkles,
  Users,
  Vote,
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
import {
  playChoiceSound,
  playEndingSound,
  playSoftClick,
} from '../utils/sound';

interface LiveWorkshopStageProps {
  room: RoomSnapshot;
  muted: boolean;
  voiceEnabled: boolean;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onOpenVoting: () => void;
  onExtendVoting: () => void;
  onCloseVoting: (fallbackChoice?: ChoiceId) => void;
  onManualChoose: (choiceId: ChoiceId) => void;
  onNextScene: () => void;
  onRestart: (toLobby?: boolean) => void;
  onShowQrModal: () => void;
}

const VERDICT_ACCENTS: Record<
  StoryEnding['outcomeKey'],
  { labelClass: string; borderClass: string; bgClass: string }
> = {
  fired: {
    labelClass: 'text-rose-400',
    borderClass: 'border-rose-400/45',
    bgClass: 'bg-rose-500/15',
  },
  recovered: {
    labelClass: 'text-sky-400',
    borderClass: 'border-sky-400/45',
    bgClass: 'bg-sky-500/15',
  },
  promoted: {
    labelClass: 'text-emerald-400',
    borderClass: 'border-emerald-400/45',
    bgClass: 'bg-emerald-500/15',
  },
  warning: {
    labelClass: 'text-amber-400',
    borderClass: 'border-amber-400/45',
    bgClass: 'bg-amber-500/15',
  },
};

function formatDelta(val: number): string {
  return val > 0 ? `+${val}%` : `${val}%`;
}

export function LiveWorkshopStage({
  room,
  muted,
  voiceEnabled,
  onToggleMute,
  onToggleVoice,
  onOpenVoting,
  onCloseVoting,
  onManualChoose,
  onNextScene,
  onRestart,
  onShowQrModal,
}: LiveWorkshopStageProps) {
  const node = STORY_NODES[room.currentNodeId];
  const [endingTab, setEndingTab] = useState<'verdict' | 'pledge'>('verdict');

  // Play subtle audio cue when majority vote resolves or ending appears
  useEffect(() => {
    if (room.phase === 'consequence' && room.lastResolution && node?.type === 'scene') {
      const winner = node.choices.find((c) => c.id === room.lastResolution?.choiceId);
      if (winner) playChoiceSound(winner.tone, muted);
    } else if (room.phase === 'ending' && node?.type === 'ending') {
      playEndingSound(node.outcomeKey, muted);
    }
  }, [room.phase, room.lastResolution, node, muted]);

  // Keyboard shortcuts: Space/Enter opens voting, locks vote, or advances consequence; 1/2 manual choose
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) return;

      if (room.phase === 'watching' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        playSoftClick(muted);
        onOpenVoting();
      } else if (room.phase === 'consequence' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        playSoftClick(muted);
        onNextScene();
      } else if (room.phase === 'voting') {
        if (event.key === 'Enter' || event.key === ' ') {
          if (room.totalVotes > 0) {
            event.preventDefault();
            playSoftClick(muted);
            onCloseVoting();
          }
        } else if (event.key === '1') {
          event.preventDefault();
          onManualChoose('option1');
        } else if (event.key === '2') {
          event.preventDefault();
          onManualChoose('option2');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [room.phase, room.totalVotes, muted, onOpenVoting, onCloseVoting, onNextScene, onManualChoose]);

  const handleMovieComplete = useCallback(() => {}, []);

  if (!node) return null;

  // ENDING VIEW (2 tabs: Final Outcome vs. Live Phone Pledge)
  if (node.type === 'ending') {
    const accent = VERDICT_ACCENTS[node.outcomeKey];
    const totalPledges = room.totalPledges || 0;

    return (
      <section className="mx-auto w-full max-w-[1120px] space-y-4 px-6 py-4 lg:px-8">
        {/* Minimal Top Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 font-mono text-xs font-semibold text-amber-300">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Ending
            </span>

            <div className="flex rounded-xl border border-white/10 bg-[#171A21] p-1">
              <button
                type="button"
                onClick={() => setEndingTab('verdict')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  endingTab === 'verdict'
                    ? 'bg-amber-400 text-[#111318]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                1. Final Outcome
              </button>
              <button
                type="button"
                onClick={() => setEndingTab('pledge')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  endingTab === 'pledge'
                    ? 'bg-emerald-400 text-[#111318]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                2. Wellbeing Initiative Vote ({totalPledges})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRestart(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#171A21] px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#222733]"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              Lobby
            </button>
            <button
              type="button"
              onClick={() => onRestart(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-semibold text-[#111318] hover:bg-amber-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Play Again
            </button>
          </div>
        </div>

        <WellBeingHUD stats={room.stats} />

        {endingTab === 'verdict' ? (
          <motion.div
            key="verdict-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#171A21] shadow-2xl"
          >
            {/* Visual Hero Banner with Image */}
            <div className="relative h-64 w-full overflow-hidden sm:h-80">
              <img
                src={node.image}
                alt={node.imageAlt}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171A21] via-[#171A21]/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <span className="inline-block rounded-full border border-white/15 bg-black/60 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur-md">
                  {node.readinessLabel}
                </span>
                <h1 className="mt-2 font-display text-3xl font-semibold text-white sm:text-5xl">
                  {node.verdictTitle}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-8">
                <div className={`rounded-2xl border p-4 ${accent.borderClass} ${accent.bgClass}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${accent.labelClass}`}>
                    Lesson
                  </p>
                  <p className="mt-1 text-base font-medium text-white">{node.takeaway}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#111318] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Question for the class
                  </p>
                  <p className="mt-1 text-base font-medium text-slate-100">{node.classQuestion}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4">
                <button
                  type="button"
                  onClick={() => setEndingTab('pledge')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 py-4 text-sm font-bold text-[#111318] shadow-lg transition-transform hover:scale-[1.02] hover:bg-emerald-300"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Open Wellbeing Initiative Vote ({totalPledges})
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pledge-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-emerald-400/35 bg-[#171A21] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  On Your Phones Now · Company Wellbeing Initiative
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-white">
                  Which tool would you use first?
                </h2>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-2.5 text-center font-mono">
                <span className="text-2xl font-bold text-emerald-300 tabular-nums">
                  {totalPledges}
                </span>
                <span className="ml-2 text-xs text-slate-300">votes</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {WELLBEING_PLEDGES.map((pledge) => {
                const count = room.pledges?.[pledge.id] ?? 0;
                const pct = totalPledges > 0 ? Math.round((count / totalPledges) * 100) : 0;

                return (
                  <div
                    key={pledge.id}
                    className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#111318] p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-amber-400/15 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
                          {pledge.code}
                        </span>
                        <span className="font-mono text-2xl font-bold text-emerald-300 tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <h3 className="pt-1 font-display text-xl font-semibold text-white">
                        {pledge.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-300">{pledge.description}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                        <span className="text-emerald-400">{pledge.shortTag}</span>
                        <span>{count} votes</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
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
      </section>
    );
  }

  // ACTIVE SCENE VIEW (Short & clean: scene title, time & place, question, 2 options, and post-vote 1-liner + bar changes)
  const scene: StoryScene = node;
  const isHoldState = room.phase === 'voting' || room.phase === 'consequence';

  const pct1 = room.totalVotes > 0 ? Math.round((room.votes.option1 / room.totalVotes) * 100) : 0;
  const pct2 = room.totalVotes > 0 ? 100 - pct1 : 0;

  const winningChoice =
    room.phase === 'consequence' && room.lastResolution
      ? scene.choices.find((c) => c.id === room.lastResolution?.choiceId) || null
      : null;

  const decisionOverlay =
    room.phase === 'voting' ? (
      <div className="rounded-3xl border border-white/15 bg-[#111318]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
        {/* Voting Header */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
            {scene.promptQuestion}
          </h2>

          <div className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums">
            <span className="rounded-lg bg-white/10 px-3 py-1 text-amber-300">
              {room.totalVotes} / {room.audienceCount} voted
            </span>
          </div>
        </div>

        {/* Two Options */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
                className={`flex flex-col justify-between gap-3.5 rounded-2xl border p-5 text-left transition-all ${
                  isLeading
                    ? 'border-amber-400 bg-amber-400/15'
                    : 'border-white/15 bg-[#171A21]/95 hover:border-white/35'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-base font-semibold leading-snug text-white sm:text-lg">
                    <span className="mr-2 font-mono text-amber-400">
                      Option {choice.keyHint}:
                    </span>
                    {choice.shortLabel}
                  </p>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-2xl font-bold leading-none text-amber-300">{pct}%</p>
                    <p className="mt-1 text-[11px] text-slate-400">{count} votes</p>
                  </div>
                </div>

                {/* Live Voter Avatars Row */}
                {votersForChoice.length > 0 && (
                  <div className="flex items-center -space-x-1.5 overflow-hidden py-0.5">
                    {votersForChoice.slice(0, 12).map((v) => {
                      const av = getAvatarById(v.avatarId);
                      return (
                        <img
                          key={v.clientId}
                          src={av.svgDataUri}
                          alt={av.name}
                          title={av.name}
                          className="inline-block h-7 w-7 rounded-full ring-2 ring-[#111318]"
                        />
                      );
                    })}
                    {votersForChoice.length > 12 && (
                      <span className="ml-2 inline-flex h-6 items-center rounded-full bg-white/15 px-2 font-mono text-[10px] font-bold text-white">
                        +{votersForChoice.length - 12}
                      </span>
                    )}
                  </div>
                )}

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Manual Finish Voting Control */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate-400">
            Press Space/Enter to finish voting (or click Option 1 / Option 2)
          </span>
          <button
            type="button"
            disabled={room.totalVotes === 0}
            onClick={() => {
              playSoftClick(muted);
              onCloseVoting();
            }}
            className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-[#111318] shadow-md transition-transform hover:scale-105 hover:bg-amber-300 disabled:opacity-40"
          >
            Finish Voting ({room.totalVotes} in)
          </button>
        </div>
      </div>
    ) : room.phase === 'consequence' && winningChoice && room.lastResolution ? (
      <div className="rounded-3xl border border-white/20 bg-[#111318]/95 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            {/* Bar Changes Pill Row */}
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
              <span className="rounded-full bg-white/10 px-3 py-1 text-amber-300">
                Option {winningChoice.keyHint} Won
              </span>
              <span
                className={`rounded-full px-3 py-1 ${
                  winningChoice.effects.stress <= 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                Stress {formatDelta(winningChoice.effects.stress)} ({room.stats.stress}%)
              </span>
              <span
                className={`rounded-full px-3 py-1 ${
                  winningChoice.effects.promotion >= 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                Promotion {formatDelta(winningChoice.effects.promotion)} ({room.stats.promotion}%)
              </span>
            </div>

            {/* One-line summary of what happened */}
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              {winningChoice.consequenceTitle}
            </h2>

            {/* Lesson */}
            <p className="max-w-2xl text-sm text-slate-300">
              <span className="font-semibold text-amber-300">{winningChoice.insightLabel}:</span>{' '}
              {winningChoice.insightText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playSoftClick(muted);
              onNextScene();
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-7 py-4 text-sm font-bold text-[#111318] shadow-lg transition-transform hover:scale-[1.02] hover:bg-amber-300"
          >
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    ) : null;

  return (
    <section className="mx-auto w-full max-w-[1120px] space-y-3.5 px-6 py-4 lg:px-8">
      {/* Top Strip: Scene Title, Time & Place, and Open Voting Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 font-mono text-xs font-bold text-amber-300">
            {scene.actLabel} · {scene.title}
          </span>
          <span className="text-xs font-medium text-slate-300">
            {scene.dayTime} · {scene.location}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {room.phase === 'watching' && (
            <button
              type="button"
              onClick={() => {
                playSoftClick(muted);
                onOpenVoting();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-1.5 text-xs font-bold text-[#111318] shadow-md transition-transform hover:scale-105 hover:bg-emerald-300"
            >
              <Vote className="h-3.5 w-3.5" aria-hidden="true" />
              Open Voting (Space)
            </button>
          )}

          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 tabular-nums">
            <Users className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {room.audienceCount}
          </span>

          <button
            type="button"
            onClick={() => {
              playSoftClick(muted);
              onShowQrModal();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#171A21] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#222733]"
          >
            <QrCode className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            {room.roomCode}
          </button>
        </div>
      </div>

      {/* Two Bars: Stress & Promotion chances */}
      <WellBeingHUD
        stats={room.stats}
        deltas={room.phase === 'consequence' && winningChoice ? winningChoice.effects : null}
      />

      {/* Widescreen Cinema Frame */}
      <CinemaPlayer
        sceneId={scene.id}
        image={scene.image}
        imageAlt={scene.imageAlt}
        title={scene.title}
        actLabel={scene.actLabel}
        dayTime={`${scene.dayTime} · ${scene.location}`}
        atmosphere={scene.atmosphere}
        shots={scene.shots}
        isDecisionHold={isHoldState}
        muted={muted}
        voiceEnabled={voiceEnabled}
        onToggleMute={onToggleMute}
        onToggleVoice={onToggleVoice}
        onMovieComplete={handleMovieComplete}
        onSkipToDecision={room.phase === 'watching' ? onOpenVoting : undefined}
        decisionOverlay={decisionOverlay}
      />
    </section>
  );
}

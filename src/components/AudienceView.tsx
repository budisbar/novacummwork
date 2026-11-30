import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Sparkles, Users } from 'lucide-react';
import {
  STORY_NODES,
  StoryEnding,
  StoryScene,
  WELLBEING_PLEDGES,
  getEnergyStatus,
  getStandingStatus,
  getStressStatus,
} from '../data/storyData';
import { WORKSHOP_AVATARS, getAvatarById } from '../data/avatars';
import { useWorkshopRoom } from '../hooks/useWorkshopRoom';
import type { ChoiceId } from '../shared/workshopProtocol';

interface AudienceViewProps {
  initialRoomCode: string | null;
  onExitToHost: () => void;
}

export function AudienceView({ initialRoomCode, onExitToHost }: AudienceViewProps) {
  const [activeCode, setActiveCode] = useState<string | null>(
    initialRoomCode ? initialRoomCode.toUpperCase() : null,
  );
  const [codeInput, setCodeInput] = useState<string>(initialRoomCode?.toUpperCase() || '');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [voteAlertFlash, setVoteAlertFlash] = useState<boolean>(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState<boolean>(false);
  const prevPhaseRef = useRef<string | null>(null);

  const { room, connected, error, castVote, castPledge, selectAvatar } = useWorkshopRoom(
    activeCode,
    'audience',
  );

  useEffect(() => {
    if (!room || room.phase !== 'voting' || !room.votingEndsAt) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [room]);

  // Vibrate phone & flash border the instant voting or final pledge opens!
  useEffect(() => {
    if (!room) return;
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = room.phase;

    if (
      (room.phase === 'voting' && prevPhase !== 'voting') ||
      (room.phase === 'ending' && prevPhase !== 'ending')
    ) {
      try {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate([140, 70, 140]);
        }
      } catch {
        // Ignore on devices that block vibrate API
      }
      setVoteAlertFlash(true);
      const t = window.setTimeout(() => setVoteAlertFlash(false), 1200);
      return () => window.clearTimeout(t);
    }
  }, [room]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (!cleaned) return;
    setActiveCode(cleaned);
    const url = new URL(window.location.href);
    url.searchParams.set('join', cleaned);
    window.history.replaceState({}, '', url.toString());
  };

  if (!activeCode || error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#111318] px-6 py-10 text-[#F4F4F0]">
        <div className="w-full max-w-sm space-y-6 rounded-3xl border border-white/10 bg-[#171A21] p-7">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-semibold text-amber-400">Live Voting</p>
            <h1 className="font-display text-2xl font-semibold text-white">Ready to Clock In?</h1>
            <p className="text-xs text-slate-400">Enter the 4-letter code on screen</p>
          </div>

          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <input
              id="room-code-input"
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="ABCD"
              autoComplete="off"
              className="w-full rounded-2xl border border-white/15 bg-[#111318] px-4 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.28em] text-white placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
            />

            {error && (
              <p role="alert" className="text-center text-xs font-medium text-rose-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-[#111318] hover:bg-amber-300"
            >
              Join Game
            </button>
          </form>

          <div className="border-t border-white/10 pt-4 text-center">
            <button
              type="button"
              onClick={onExitToHost}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Back to Presenter Screen
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#111318] px-6 text-center text-white">
        <p className="font-display text-xl">Joining room {activeCode}...</p>
      </div>
    );
  }

  const node = STORY_NODES[room.currentNodeId];
  const remainingSec = room.votingEndsAt
    ? Math.max(0, Math.ceil((room.votingEndsAt - nowMs) / 1000))
    : null;

  const pct1 = room.totalVotes > 0 ? Math.round((room.votes.option1 / room.totalVotes) * 100) : 0;
  const pct2 = room.totalVotes > 0 ? 100 - pct1 : 0;
  const totalPledges = room.totalPledges || 0;
  const myAvatar = getAvatarById(room.myAvatarId);

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#111318] text-[#F4F4F0] transition-shadow duration-300 ${
        voteAlertFlash ? 'ring-4 ring-inset ring-emerald-400' : ''
      }`}
    >
      {/* Minimal Phone Header with Current Avatar Pill */}
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs">
        <button
          type="button"
          onClick={() => setAvatarModalOpen((o) => !o)}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#171A21] py-1 pl-1.5 pr-3 text-left transition-colors hover:border-amber-400/50"
        >
          <img
            src={myAvatar.svgDataUri}
            alt={myAvatar.name}
            className="h-6 w-6 rounded-full"
          />
          <span className="font-semibold text-white">{myAvatar.name}</span>
          <span className="text-[10px] text-amber-400">Change</span>
        </button>

        <div className="flex items-center gap-2 font-mono text-slate-300 tabular-nums">
          <span>{room.roomCode}</span>
          <span className={connected ? 'text-emerald-400' : 'text-amber-400'}>●</span>
        </div>
      </header>

      {/* Slide-Down 25-Avatar Picker Modal (Available Anytime) */}
      {avatarModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setAvatarModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-[#171A21] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-400">25 Workplace Personas</p>
                <h2 className="font-display text-xl font-semibold text-white">
                  Choose Your Avatar
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(false)}
                className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-[#111318]"
              >
                Done
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {WORKSHOP_AVATARS.map((av) => {
                const isSelected = av.id === myAvatar.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      selectAvatar(av.id);
                      setAvatarModalOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border p-2 text-center transition-all active:scale-95 ${
                      isSelected
                        ? 'border-amber-400 bg-amber-400/20 ring-2 ring-amber-400'
                        : 'border-white/10 bg-[#111318] hover:border-white/25'
                    }`}
                  >
                    <img
                      src={av.svgDataUri}
                      alt={av.name}
                      className="h-11 w-11 rounded-full shadow-md"
                    />
                    <span className="w-full truncate text-[10px] font-medium text-slate-200">
                      {av.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-6">
        {/* Compact 3-Stat Pill Bar */}
        {room.phase !== 'lobby' && (
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#171A21] p-2 text-center text-[11px]">
            <div className="rounded-xl bg-[#111318] py-1.5">
              <p className="text-slate-400">Energy</p>
              <p
                className={`font-mono text-sm font-bold ${
                  getEnergyStatus(room.stats.energy).colorClass
                }`}
              >
                {room.stats.energy}%
              </p>
            </div>
            <div className="rounded-xl bg-[#111318] py-1.5">
              <p className="text-slate-400">Stress</p>
              <p
                className={`font-mono text-sm font-bold ${
                  getStressStatus(room.stats.stress).colorClass
                }`}
              >
                {room.stats.stress}%
              </p>
            </div>
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 py-1.5">
              <p className="font-semibold text-amber-300">⚡ Efficiency</p>
              <p
                className={`font-mono text-sm font-bold ${
                  getStandingStatus(room.stats.workStanding).colorClass
                }`}
              >
                {room.stats.workStanding}%
              </p>
            </div>
          </div>
        )}

        {/* Phase: Lobby (Includes Inline 25-Avatar Picker!) */}
        {room.phase === 'lobby' && (
          <div className="space-y-4 rounded-3xl border border-white/10 bg-[#171A21] p-5 text-center">
            <div className="flex items-center justify-center gap-3">
              <img
                src={myAvatar.svgDataUri}
                alt={myAvatar.name}
                className="h-16 w-16 rounded-full ring-2 ring-amber-400 shadow-lg"
              />
              <div className="text-left">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  You’re Clocked In!
                </p>
                <h1 className="font-display text-xl font-semibold text-white">
                  {myAvatar.name}
                </h1>
                <p className="text-xs text-slate-400">
                  Tap any avatar below to appear on the big screen
                </p>
              </div>
            </div>

            {/* 25-Avatar Grid right inside the Lobby */}
            <div className="grid max-h-[48vh] grid-cols-5 gap-2 overflow-y-auto rounded-2xl border border-white/10 bg-[#111318] p-2.5">
              {WORKSHOP_AVATARS.map((av) => {
                const isSelected = av.id === myAvatar.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => selectAvatar(av.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-all active:scale-95 ${
                      isSelected
                        ? 'border-amber-400 bg-amber-400/20 ring-2 ring-amber-400'
                        : 'border-white/5 bg-[#171A21] hover:border-white/20'
                    }`}
                  >
                    <img
                      src={av.svgDataUri}
                      alt={av.name}
                      className="h-10 w-10 rounded-full"
                    />
                    <span className="w-full truncate text-[9px] font-medium text-slate-200">
                      {av.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-4 py-1.5 text-xs text-slate-300">
              <Users className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span className="font-mono font-bold text-white">{room.audienceCount}</span>
              <span>in the room</span>
            </div>
          </div>
        )}

        {/* Phase: Watching */}
        {room.phase === 'watching' && node && node.type === 'scene' && (
          <div className="space-y-3 rounded-3xl border border-white/10 bg-[#171A21] p-7 text-center">
            <p className="text-xs font-semibold text-amber-400">{node.actLabel}</p>
            <h1 className="font-display text-3xl font-semibold text-white">{node.title}</h1>
            <p className="text-xs text-slate-400">Listen to the presenter · Voting opens next</p>
          </div>
        )}

        {/* Phase: Voting */}
        {room.phase === 'voting' && node && node.type === 'scene' && (
          <div className="space-y-4">
            <div className="space-y-1 text-center">
              <div className="flex items-center justify-center gap-2 text-xs">
                {(node as StoryScene).isCrisisIntervention ? (
                  <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 font-mono font-bold text-white">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    CODE RED
                  </span>
                ) : (
                  <span className="font-semibold text-amber-400">Tap to Vote</span>
                )}
                {remainingSec !== null && (
                  <span
                    className={`font-mono font-bold ${
                      remainingSec <= 5 ? 'text-rose-400' : 'text-slate-300'
                    }`}
                  >
                    · {remainingSec}s
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl font-semibold text-white">
                {(node as StoryScene).promptQuestion}
              </h1>
            </div>

            <div className="space-y-3">
              {(node as StoryScene).choices.map((choice, idx) => {
                const choiceId: ChoiceId = choice.id;
                const isSelected = room.myVote === choiceId;
                const isOverwork = choice.tone === 'overwork';
                const pct = idx === 0 ? pct1 : pct2;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => castVote(choiceId)}
                    className={`w-full rounded-2xl border p-5 text-left transition-all active:scale-[0.98] ${
                      isSelected
                        ? isOverwork
                          ? 'border-amber-400 bg-amber-400/15'
                          : 'border-emerald-400 bg-emerald-400/15'
                        : 'border-white/15 bg-[#171A21]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-lg font-semibold text-white">
                        <span
                          className={`mr-2 font-mono ${
                            isOverwork ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {choice.keyHint}.
                        </span>
                        {choice.shortLabel}
                      </p>

                      {isSelected && (
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isOverwork
                              ? 'bg-amber-400 text-[#111318]'
                              : 'bg-emerald-400 text-[#111318]'
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    {room.myVote && (
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between font-mono text-xs text-slate-300">
                          <span>Live Poll</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${
                              isOverwork ? 'bg-amber-400' : 'bg-emerald-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase: Consequence */}
        {room.phase === 'consequence' && node && node.type === 'scene' && room.lastResolution && (
          <div className="space-y-3 rounded-3xl border border-white/10 bg-[#171A21] p-6 text-center">
            {(() => {
              const winningChoice = node.choices.find(
                (c) => c.id === room.lastResolution?.choiceId,
              );
              if (!winningChoice) return null;

              return (
                <>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${
                      winningChoice.tone === 'rest'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {winningChoice.shortLabel}
                  </span>
                  <h1 className="font-display text-2xl font-semibold text-white">
                    {winningChoice.consequenceTitle}
                  </h1>
                  <p className="rounded-xl bg-[#111318] p-3 font-mono text-xs text-amber-200">
                    😂 {winningChoice.funnyQuip}
                  </p>
                </>
              );
            })()}
          </div>
        )}

        {/* Phase: Ending (Clean 3-Tap Pledge) */}
        {room.phase === 'ending' && node && node.type === 'ending' && (
          <div className="space-y-4 rounded-3xl border border-emerald-400/35 bg-[#171A21] p-6">
            <div className="space-y-1 text-center">
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Final Poll
              </p>
              <h1 className="font-display text-xl font-semibold text-white">
                {(node as StoryEnding).verdictTitle}
              </h1>
              <p className="text-xs text-slate-400">
                Tap 1 Wellbeing Initiative you would actually use:
              </p>
            </div>

            <div className="space-y-2.5">
              {WELLBEING_PLEDGES.map((pledge) => {
                const isSelected = room.myPledge === pledge.id;
                const count = room.pledges?.[pledge.id] ?? 0;
                const pct = totalPledges > 0 ? Math.round((count / totalPledges) * 100) : 0;

                return (
                  <button
                    key={pledge.id}
                    type="button"
                    onClick={() => castPledge(pledge.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-400/15'
                        : 'border-white/15 bg-[#111318]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-white">{pledge.title}</p>
                        <p className="font-mono text-[11px] text-emerald-400">
                          ⚡ {pledge.shortTag}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-emerald-300">{pct}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

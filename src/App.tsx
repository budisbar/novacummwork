import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X } from 'lucide-react';
import { useWorkshopRoom } from './hooks/useWorkshopRoom';
import { AudienceView } from './components/AudienceView';
import { WorkshopLobby } from './components/WorkshopLobby';
import { LiveWorkshopStage } from './components/LiveWorkshopStage';
import { cinemaSoundtrack, playSoftClick, stopNarrator } from './utils/sound';

function getInitialJoinCode(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const join = params.get('join');
  return join ? join.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) : null;
}

export default function App() {
  const [joinCode, setJoinCode] = useState<string | null>(() => getInitialJoinCode());
  const [isAudienceMode, setIsAudienceMode] = useState<boolean>(() => Boolean(getInitialJoinCode()));

  const [hostRoomCode, setHostRoomCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem('rtci_host_room');
    } catch {
      return null;
    }
  });

  const [muted, setMuted] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);

  // Create a fresh workshop room for the presenter if one isn't active yet
  useEffect(() => {
    if (isAudienceMode || hostRoomCode) return;

    let cancelled = false;
    fetch('/api/rooms', { method: 'POST' })
      .then((res) => res.json())
      .then((data: { roomCode?: string }) => {
        if (cancelled || !data.roomCode) return;
        setHostRoomCode(data.roomCode);
        try {
          window.sessionStorage.setItem('rtci_host_room', data.roomCode);
        } catch {
          // Ignore storage restrictions
        }
      })
      .catch(() => {
        // Fallback code if network hiccups briefly before WS connects
        if (!cancelled) {
          setHostRoomCode('WORK');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAudienceMode, hostRoomCode]);

  const { room, connected, send } = useWorkshopRoom(
    isAudienceMode ? null : hostRoomCode,
    'host',
  );

  // Stop ambient movie score when returning to lobby
  useEffect(() => {
    if (!room || room.phase === 'lobby') {
      cinemaSoundtrack.stop();
      stopNarrator();
    }
  }, [room]);

  // Audience Phone Mode (opened by scanning QR code)
  if (isAudienceMode) {
    return (
      <AudienceView
        initialRoomCode={joinCode}
        onExitToHost={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('join');
          window.history.replaceState({}, '', url.toString());
          setJoinCode(null);
          setIsAudienceMode(false);
        }}
      />
    );
  }

  const activeCode = room?.roomCode || hostRoomCode || '----';
  const joinUrl =
    typeof window !== 'undefined' && activeCode !== '----'
      ? `${window.location.origin}/?join=${activeCode}`
      : '';

  return (
    <div className="flex min-h-screen flex-col bg-[#111318] text-[#F4F4F0]">
      {/* Minimal 3-Zone Workshop Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#111318]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              playSoftClick(muted);
              send({ type: 'host:restart', toLobby: true });
            }}
            className="font-display text-lg font-semibold tracking-tight text-[#F4F4F0] transition-colors hover:text-amber-300 whitespace-nowrap shrink-0"
          >
            Ready to Clock In?
          </button>

          <div className="hidden items-center gap-3 text-xs text-slate-300 sm:flex">
            <span className="font-mono font-semibold text-amber-300 tabular-nums">
              Room {activeCode}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums">
              {room?.audienceCount ?? 0} joined
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className={connected ? 'text-emerald-400' : 'text-slate-400'}>
              {connected ? 'Live' : 'Connecting'}
            </span>
          </div>

          <div className="shrink-0">
            {room && room.phase !== 'lobby' ? (
              <button
                type="button"
                onClick={() => {
                  playSoftClick(muted);
                  send({ type: 'host:restart', toLobby: true });
                }}
                className="rounded-lg border border-white/15 bg-[#171A21] px-4 py-2 text-xs font-semibold text-[#F4F4F0] transition-colors hover:bg-[#222733] whitespace-nowrap shrink-0"
              >
                QR Lobby
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSoftClick(muted);
                  send({ type: 'host:start' });
                }}
                disabled={!room}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#111318] transition-colors hover:bg-amber-300 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                Start Workshop
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workshop Stage */}
      <main className="flex flex-1 flex-col">
        {!room ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <p className="font-display text-2xl text-slate-200">Setting up your live room...</p>
            <p className="mt-2 text-sm text-slate-400">Generating QR code for your audience.</p>
          </div>
        ) : room.phase === 'lobby' ? (
          <WorkshopLobby
            roomCode={room.roomCode}
            audienceCount={room.audienceCount}
            participants={room.participants}
            joinUrl={joinUrl}
            onStartWorkshop={() => {
              playSoftClick(muted);
              send({ type: 'host:start' });
            }}
            onOpenPhonePreview={() => {
              setJoinCode(room.roomCode);
              setIsAudienceMode(true);
            }}
          />
        ) : (
          <LiveWorkshopStage
            room={room}
            muted={muted}
            voiceEnabled={voiceEnabled}
            onToggleMute={() => setMuted((m) => !m)}
            onToggleVoice={() => setVoiceEnabled((v) => !v)}
            onOpenVoting={() => send({ type: 'host:open_voting', durationSec: 10 })}
            onExtendVoting={() => send({ type: 'host:extend_voting', extraSec: 10 })}
            onCloseVoting={(fallbackChoice) => send({ type: 'host:close_voting', fallbackChoice })}
            onManualChoose={(choiceId) => send({ type: 'host:manual_choose', choiceId })}
            onNextScene={() => send({ type: 'host:next_scene' })}
            onRestart={(toLobby) => send({ type: 'host:restart', toLobby })}
            onShowQrModal={() => setQrModalOpen(true)}
          />
        )}
      </main>

      {/* Giant Auditorium QR Code Overlay for Back-Row Scanning */}
      {qrModalOpen && joinUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scan QR code to join live voting"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-6 backdrop-blur-md"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg space-y-6 rounded-3xl border border-white/20 bg-[#171A21] p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              aria-label="Close QR code"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Auditorium Live Join
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F4F4F0]">
                Point Phone Camera Here
              </h2>
            </div>

            <div className="mx-auto inline-block rounded-3xl bg-white p-6 shadow-2xl">
              <QRCodeSVG
                value={joinUrl}
                size={340}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#111318"
              />
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#111318] px-6 py-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Room Code
              </p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-[0.28em] text-amber-300 tabular-nums">
                {activeCode}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

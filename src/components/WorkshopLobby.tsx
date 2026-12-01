import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  FileSpreadsheet,
  Play,
  Smartphone,
  Users,
} from 'lucide-react';
import { SCENE_IMAGES } from '../data/storyData';
import { getAvatarById } from '../data/avatars';
import type { AudienceParticipant } from '../shared/workshopProtocol';
import { AtmosphereCanvas } from './AtmosphereCanvas';

interface WorkshopLobbyProps {
  roomCode: string;
  audienceCount: number;
  participants: AudienceParticipant[];
  joinUrl: string;
  onStartWorkshop: () => void;
  onOpenPhonePreview: () => void;
}

export function WorkshopLobby({
  roomCode,
  audienceCount,
  participants,
  joinUrl,
  onStartWorkshop,
  onOpenPhonePreview,
}: WorkshopLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [introStep, setIntroStep] = useState<'none' | 'hr' | 'teaser'>('none');
  const [qrFullscreen, setQrFullscreen] = useState(false);

  // Allow keyboard navigation (Space, Enter, ArrowRight / ArrowLeft, Escape) during the intro sequence
  useEffect(() => {
    if (introStep === 'none') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        setIntroStep((prev) => (prev === 'hr' ? 'teaser' : 'none'));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIntroStep((prev) => (prev === 'teaser' ? 'hr' : 'none'));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIntroStep('none');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [introStep]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <section className="relative mx-auto flex w-full max-w-[1140px] flex-1 flex-col justify-center px-6 py-8 lg:px-8">
      {/* Subtle Background Cinema Glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-25">
        <img
          src={SCENE_IMAGES.intro}
          alt=""
          className="h-full w-full scale-105 object-cover blur-xl"
        />
        <AtmosphereCanvas atmosphere="late_night" paused={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-[#111318]/80 to-[#111318]" />
      </div>

      {/* Giant Auditorium Fullscreen QR Modal */}
      <AnimatePresence>
        {qrFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrFullscreen(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-6 text-center backdrop-blur-lg"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-6 rounded-3xl border border-white/20 bg-[#171A21] p-10 shadow-2xl"
            >
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-400">
                Scan from Anywhere in the Auditorium
              </p>
              <div className="rounded-3xl bg-white p-7 shadow-2xl">
                <QRCodeSVG
                  value={joinUrl}
                  size={380}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#111318"
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wider text-slate-400">Room Code</p>
                <p className="font-mono text-5xl font-bold tracking-[0.25em] text-amber-300">
                  {roomCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrFullscreen(false)}
                className="rounded-xl border border-white/15 bg-white/10 px-6 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                Close Fullscreen QR
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Presentation Intro Sequence: Click 1 = HR Slide -> Click 2 = Dark Teaser Screen -> Click 3 = QR Lobby */}
      <AnimatePresence mode="wait">
        {introStep === 'hr' && (
          <motion.div
            key="intro-hr-slide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIntroStep('teaser')}
            role="button"
            tabIndex={0}
            aria-label="HR slide — click to continue"
            className="fixed inset-0 z-50 flex cursor-pointer select-none flex-col justify-between bg-[#ECEEF2] p-8 text-slate-900 sm:p-14"
          >
            {/* Dry Corporate HR Header */}
            <div className="border-b-2 border-slate-300 pb-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Human Resources · Employee Wellbeing Initiative
              </p>
              <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Mental Health at Work: Key Global Figures
              </h1>
            </div>

            {/* 3 Real Figures (WHO & ILO, 2022) — No QR code, no room code, no invented stats */}
            <div className="mx-auto my-auto grid w-full max-w-5xl grid-cols-1 gap-6 py-8 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-xl border border-slate-300 bg-white p-7 shadow-sm">
                <p className="font-mono text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                  12 billion
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-700">
                  12 billion workdays are lost every year to depression and anxiety
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-300 bg-white p-7 shadow-sm">
                <p className="font-mono text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                  US$ 1 trillion
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-700">
                  This costs the world economy almost US$ 1 trillion
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-300 bg-white p-7 shadow-sm">
                <p className="font-mono text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                  15%
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-700">
                  15% of working-age adults had a mental disorder in 2019
                </p>
              </div>
            </div>

            {/* Source Line */}
            <div className="flex items-center justify-between border-t border-slate-300 pt-4 font-sans text-xs text-slate-500">
              <span>Source: WHO &amp; ILO, 2022</span>
              <span className="font-mono text-[11px] text-slate-400">Click to continue</span>
            </div>
          </motion.div>
        )}

        {introStep === 'teaser' && (
          <motion.div
            key="intro-teaser-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIntroStep('none')}
            role="button"
            tabIndex={0}
            aria-label="Transition screen — click to open the QR lobby"
            className="fixed inset-0 z-50 flex cursor-pointer select-none items-center justify-center bg-[#0B0D11] px-8 text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl font-semibold tracking-tight text-[#F4F4F0] sm:text-6xl md:text-7xl"
            >
              Today, we’re testing you.
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Clean 2-Column Hero */}
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Bold Title + Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-8 lg:col-span-7"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Interactive Workshop Game
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setIntroStep('hr');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-amber-400/40 hover:text-white"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                HR Slide Intro
              </button>
            </div>

            <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-tight text-[#F4F4F0] text-balance sm:text-6xl">
              Ready to Clock In?
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-slate-300">
              André, 28, wants a promotion to Senior Analyst. For three months he has worked from 8
              AM to 11 PM, and he is showing the first signs of burnout: bad sleep, headaches,
              forgetting things.
            </p>
          </div>

          {/* Primary Buttons & Live Counter */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onStartWorkshop}
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amber-400 px-8 py-4 text-base font-bold text-[#111318] shadow-lg shadow-amber-400/15 transition-all hover:scale-[1.02] hover:bg-amber-300"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              Start Game
            </button>

            <button
              type="button"
              onClick={onOpenPhonePreview}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-[#171A21] px-5 py-4 text-sm font-medium text-slate-200 transition-colors hover:bg-[#222733]"
            >
              <Smartphone className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Phone View
            </button>

            <div className="ml-2 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#171A21]/80 px-4 py-3">
              <Users className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <span className="font-mono text-xl font-bold text-white tabular-nums">
                {audienceCount}
              </span>
              <span className="text-xs text-slate-400">joined</span>
            </div>
          </div>

          {/* Live Avatar Wall: Pops up as classmates join and pick their persona! */}
          {participants.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {participants.slice(0, 24).map((p) => {
                const av = getAvatarById(p.avatarId);
                return (
                  <motion.div
                    key={p.clientId}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#171A21]/90 py-1 pl-1.5 pr-3 shadow-md"
                  >
                    <img
                      src={av.svgDataUri}
                      alt={av.name}
                      className="h-7 w-7 rounded-full"
                    />
                    <span className="text-xs font-medium text-slate-200">{av.name}</span>
                  </motion.div>
                );
              })}
              {participants.length > 24 && (
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-slate-300">
                  +{participants.length - 24} more
                </span>
              )}
            </div>
          )}
        </motion.div>

        {/* Right: Clean Scannable QR Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-5 rounded-3xl border border-white/15 bg-[#171A21]/90 p-8 text-center shadow-2xl backdrop-blur-md lg:col-span-5"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Scan with Phone Camera
            </p>
            <h2 className="font-display text-2xl font-semibold text-white">Join Live Voting</h2>
          </div>

          <div
            onClick={() => setQrFullscreen(true)}
            title="Click to enlarge QR code for the back row"
            className="group relative cursor-pointer rounded-3xl bg-white p-6 shadow-2xl transition-transform hover:scale-[1.03]"
          >
            <QRCodeSVG
              value={joinUrl}
              size={270}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#111318"
            />
            <span className="mt-2 block font-sans text-[11px] font-semibold text-slate-500 group-hover:text-slate-900">
              Click to Enlarge for Back Row ⤢
            </span>
          </div>

          <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111318] px-5 py-3.5">
            <div className="text-left">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Room Code</p>
              <p className="font-mono text-2xl font-bold tracking-[0.22em] text-amber-300">
                {roomCode}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1E232E] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-[#272D3B]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

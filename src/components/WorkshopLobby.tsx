import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  FileSpreadsheet,
  Play,
  Smartphone,
  Sparkles,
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
  const [showBoringHrSlide, setShowBoringHrSlide] = useState(false);
  const [qrFullscreen, setQrFullscreen] = useState(false);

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
          src={SCENE_IMAGES.vergeDesk}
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

      {/* Idea A: Clean "Boring HR Slide" Hook Modal */}
      <AnimatePresence>
        {showBoringHrSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#E5E7EB] p-8 text-slate-900 sm:p-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-slate-700 pb-4 font-mono">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  CORPORATE HR COMPLIANCE · MANDATORY BRIEFING
                </p>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  SLIDE 1 OF 84: WELLBEING POLICY #404-B
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setShowBoringHrSlide(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-sans text-sm font-bold text-[#111318] shadow-lg transition-transform hover:scale-105 hover:bg-amber-300"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ditch the Slides → Tell Leo’s Story
              </button>
            </div>

            <div className="mx-auto my-auto grid w-full max-w-5xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-6 rounded-xl border-2 border-slate-400 bg-white p-8 font-mono text-sm text-slate-700 shadow-inner lg:col-span-8">
                <p className="bg-slate-200 px-3 py-2 font-bold text-slate-900">
                  SECTION 1.1 — STATISTICAL SUMMARY (DO NOT FALL ASLEEP):
                </p>
                <ul className="list-disc space-y-3 pl-5">
                  <li>
                    <strong>68.4% of employees</strong> report elevated stress after 6:00 PM.
                  </li>
                  <li>
                    Company Policies 404-A/B/C are stored in{' '}
                    <code className="bg-slate-100 px-1.5 py-0.5">\HR\Compliance\Unread_PDFs</code>.
                  </li>
                  <li>
                    <strong>Actual Policy Usage: 2.1%</strong> (Everyone else forgot this slide in 4
                    minutes).
                  </li>
                </ul>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-300 pt-5 text-center">
                  <div className="rounded-lg bg-slate-100 p-3">
                    <p className="text-xs uppercase text-slate-500">Slides Left</p>
                    <p className="mt-1 text-3xl font-bold text-slate-800">83</p>
                  </div>
                  <div className="rounded-lg bg-slate-100 p-3">
                    <p className="text-xs uppercase text-slate-500">Class Awake</p>
                    <p className="mt-1 text-3xl font-bold text-rose-600">12%</p>
                  </div>
                  <div className="rounded-lg bg-slate-100 p-3">
                    <p className="text-xs uppercase text-slate-500">Remembered</p>
                    <p className="mt-1 text-3xl font-bold text-slate-800">0%</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl bg-[#111318] p-6 text-center text-white shadow-xl lg:col-span-4">
                <p className="text-xs font-semibold text-amber-400">Scan to Join Live</p>
                <div className="my-4 rounded-xl bg-white p-3.5">
                  <QRCodeSVG
                    value={joinUrl}
                    size={170}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#111318"
                  />
                </div>
                <p className="font-mono text-2xl font-bold tracking-[0.2em] text-amber-300">
                  {roomCode}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-400 pt-3 font-mono text-xs text-slate-500">
              <span>CONFIDENTIAL · HUMAN RESOURCES</span>
              <span>PAGE 1 OF 84</span>
            </div>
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
                onClick={() => setShowBoringHrSlide(true)}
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
              Your phone controls Leo’s work week. Lower his{' '}
              <span className="font-semibold text-rose-300">Stress</span> to boost his{' '}
              <span className="font-semibold text-amber-300">⚡ Efficiency</span>—or push him until
              he gets fired.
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Captions,
  FastForward,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MovieShot } from '../data/storyData';
import {
  SceneAtmosphere,
  cinemaSoundtrack,
  playSoftClick,
  speakNarratorLine,
  stopNarrator,
} from '../utils/sound';
import { AtmosphereCanvas } from './AtmosphereCanvas';

interface CinemaPlayerProps {
  sceneId: string;
  image: string;
  imageAlt: string;
  title: string;
  actLabel: string;
  dayTime: string;
  atmosphere: SceneAtmosphere;
  shots: MovieShot[];
  isDecisionHold: boolean;
  muted: boolean;
  voiceEnabled: boolean;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onMovieComplete: () => void;
  onSkipToDecision?: () => void;
  isEnding?: boolean;
  decisionOverlay?: React.ReactNode;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export function CinemaPlayer({
  sceneId,
  image,
  imageAlt,
  title,
  actLabel,
  dayTime,
  atmosphere,
  shots,
  isDecisionHold,
  muted,
  voiceEnabled,
  onToggleMute,
  onToggleVoice,
  onMovieComplete,
  onSkipToDecision,
  isEnding = false,
  decisionOverlay,
}: CinemaPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [subtitlesOn, setSubtitlesOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  const completedRef = useRef(false);
  const lastSpokenShotRef = useRef<string | null>(null);

  const shotTimings = useMemo(() => {
    let cursor = 0;
    return shots.map((shot) => {
      const start = cursor;
      cursor += shot.durationMs;
      return { shot, start, end: cursor };
    });
  }, [shots]);

  const totalDurationMs = useMemo(
    () => shots.reduce((sum, s) => sum + s.durationMs, 0),
    [shots],
  );

  // Reset timeline on scene change
  useEffect(() => {
    setElapsedMs(0);
    setPaused(false);
    completedRef.current = false;
    lastSpokenShotRef.current = null;
    stopNarrator();
  }, [sceneId]);

  // Ambient soundtrack tied to scene atmosphere & mute/pause state
  useEffect(() => {
    if (paused || muted) {
      cinemaSoundtrack.stop();
    } else {
      cinemaSoundtrack.start(atmosphere, muted);
    }
    return () => {
      cinemaSoundtrack.stop();
    };
  }, [atmosphere, muted, paused]);

  // Cleanup narrator on unmount
  useEffect(() => {
    return () => {
      stopNarrator();
    };
  }, []);

  // Main 60 FPS movie timeline loop
  useEffect(() => {
    if (paused || isDecisionHold) return;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;

      setElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= totalDurationMs) {
          if (!completedRef.current) {
            completedRef.current = true;
            window.setTimeout(() => onMovieComplete(), 0);
          }
          return totalDurationMs;
        }
        return next;
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, isDecisionHold, totalDurationMs, onMovieComplete]);

  // Determine current active shot & local progress
  const activeTiming = useMemo(() => {
    const clamped = Math.min(elapsedMs, Math.max(0, totalDurationMs - 1));
    return (
      shotTimings.find((st) => clamped >= st.start && clamped < st.end) ||
      shotTimings[shotTimings.length - 1]
    );
  }, [elapsedMs, shotTimings, totalDurationMs]);

  const activeShotIndex = useMemo(
    () => Math.max(0, shotTimings.findIndex((st) => st.shot.id === activeTiming?.shot.id)),
    [shotTimings, activeTiming],
  );

  // Speak shot narration when entering a new shot
  useEffect(() => {
    if (!activeTiming || paused || isDecisionHold) return;
    const shotKey = `${sceneId}:${activeTiming.shot.id}`;
    if (voiceEnabled && lastSpokenShotRef.current !== shotKey) {
      lastSpokenShotRef.current = shotKey;
      speakNarratorLine(
        activeTiming.shot.subtitle,
        true,
        activeTiming.shot.speaker === 'André',
      );
    } else if (!voiceEnabled) {
      stopNarrator();
    }
  }, [activeTiming, sceneId, voiceEnabled, paused, isDecisionHold]);

  // Compute interpolated camera transform for current shot
  const cameraTransform = useMemo(() => {
    if (!activeTiming) return 'translate3d(0%, 0%, 0) scale(1.04)';
    const { shot, start } = activeTiming;
    const rawT = Math.max(0, Math.min(1, (elapsedMs - start) / shot.durationMs));
    const t = easeInOutSine(rawT);

    let scale = shot.from.scale + (shot.to.scale - shot.from.scale) * t;
    let x = shot.from.x + (shot.to.x - shot.from.x) * t;
    let y = shot.from.y + (shot.to.y - shot.from.y) * t;

    // Gentle organic handheld tremor on high-stress shots
    if (shot.handheld && !paused && !isDecisionHold) {
      const sec = elapsedMs / 1000;
      x += Math.sin(sec * 2.9) * 0.28;
      y += Math.cos(sec * 2.3) * 0.22;
      scale += Math.sin(sec * 1.7) * 0.004;
    }

    return `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
  }, [activeTiming, elapsedMs, paused, isDecisionHold]);

  // Track browser fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    playSoftClick(muted);
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback: toggle local theater state if iframe blocks native fullscreen
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleReplay = () => {
    playSoftClick(muted);
    completedRef.current = false;
    lastSpokenShotRef.current = null;
    setElapsedMs(0);
    setPaused(false);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetMs = ratio * totalDurationMs;
    completedRef.current = targetMs >= totalDurationMs;
    lastSpokenShotRef.current = null;
    setElapsedMs(targetMs);
    if (completedRef.current) {
      onMovieComplete();
    }
  };

  const progressPct = totalDurationMs > 0 ? Math.min(100, (elapsedMs / totalDurationMs) * 100) : 0;
  const showTitleCard = elapsedMs < 2400 && !isDecisionHold;
  const isBroken = brokenSrc === image;

  const formatTime = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl ${
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col justify-center rounded-none border-0 bg-black'
          : ''
      }`}
    >
      {/* 16:9 Widescreen Cinema Canvas */}
      <div className={`relative w-full overflow-hidden bg-black ${isFullscreen ? 'h-full' : 'aspect-[16/9]'}`}>
        {/* Animated Camera Layer */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: cameraTransform,
            transition: paused ? 'transform 120ms ease-out' : 'none',
          }}
        >
          {!isBroken ? (
            <img
              src={image}
              alt={imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setBrokenSrc(image)}
              className={`h-full w-full object-cover object-center transition-[filter] duration-500 ${
                isDecisionHold ? 'brightness-[0.68] contrast-[1.06]' : 'brightness-100'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1C212C] via-[#151922] to-[#111318] p-8 text-center">
              <BookOpen className="h-8 w-8 text-amber-400/80" aria-hidden="true" />
              <p className="font-display text-xl text-[#F4F4F0]">{title}</p>
              <p className="max-w-md text-sm text-slate-400">{imageAlt}</p>
            </div>
          )}
        </div>

        {/* Real-Time Procedural Atmospheric VFX Layer (Rain, Sunbeams, Monitor Glow, Pulse) */}
        <AtmosphereCanvas atmosphere={atmosphere} paused={paused} />

        {/* Subtle Film Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(0,0,0,0.68)_100%)]"
        />

        {/* Shot Cut Subtle Blink Transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${sceneId}-${activeShotIndex}`}
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black"
          />
        </AnimatePresence>

        {/* Top Cinema Matte Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-5 py-3.5 text-xs text-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-amber-300 truncate">{actLabel}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-300 whitespace-nowrap">
              {dayTime}
            </span>
          </div>
          {activeTiming && !isDecisionHold && (
            <span className="hidden font-mono text-[11px] text-slate-400 sm:inline whitespace-nowrap">
              Shot {activeShotIndex + 1}/{shots.length} · {activeTiming.shot.cameraLabel}
            </span>
          )}
        </div>

        {/* Opening Chapter Title Card (fades cleanly after 2.4s) */}
        <AnimatePresence>
          {showTitleCard && (
            <motion.div
              key={`title-${sceneId}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 top-14 z-10 flex flex-col items-center px-6 text-center"
            >
              <p className="font-display text-2xl font-semibold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-4xl">
                {title}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Synchronized Movie Subtitles (hidden once decision overlay takes over) */}
        <AnimatePresence mode="wait">
          {subtitlesOn && activeTiming && !isDecisionHold && (
            <motion.div
              key={`sub-${sceneId}-${activeTiming.shot.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 bottom-16 z-10 flex justify-center px-4 sm:bottom-20 sm:px-10"
            >
              <div className="max-w-3xl rounded-lg bg-black/75 px-5 py-3 text-center backdrop-blur-sm">
                {activeTiming.shot.speaker !== 'Narrator' && (
                  <p
                    className={`mb-1 text-[11px] font-semibold tracking-wide ${
                      activeTiming.shot.speaker === 'André' ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    {activeTiming.shot.speaker}
                  </p>
                )}
                <p
                  className={`text-lg leading-relaxed text-[#F8F8F4] sm:text-2xl ${
                    activeTiming.shot.speaker === 'André' ? 'italic' : 'font-semibold'
                  }`}
                >
                  {activeTiming.shot.subtitle}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Decision Overlay inside Cinema Frame (Bandersnatch Style!) */}
        <AnimatePresence>
          {isDecisionHold && decisionOverlay && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-12 z-20 flex justify-center px-4 sm:bottom-14 sm:px-8"
            >
              <div className="w-full max-w-4xl">{decisionOverlay}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cinema Player Transport Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-4 pb-3 pt-5 sm:px-5">
          {/* Scrubbable Timeline Bar with Shot Markers */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Scene movie timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(totalDurationMs / 1000)}
            aria-valuenow={Math.round(elapsedMs / 1000)}
            onClick={handleScrub}
            className="group relative mb-2.5 h-2 w-full cursor-pointer rounded-full bg-white/20"
          >
            <div
              className="h-full rounded-full bg-amber-400 transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
            />
            {shotTimings.slice(1).map((st) => (
              <span
                key={st.shot.id}
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-black/70"
                style={{ left: `${(st.start / totalDurationMs) * 100}%` }}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-200">
            {/* Left Transport Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSoftClick(muted);
                  if (elapsedMs >= totalDurationMs) {
                    handleReplay();
                  } else {
                    setPaused((p) => {
                      if (!p) stopNarrator();
                      return !p;
                    });
                  }
                }}
                aria-label={paused ? 'Play scene' : 'Pause scene'}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white/10 px-2.5 font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                {paused || elapsedMs >= totalDurationMs ? (
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {elapsedMs >= totalDurationMs ? 'Replay' : paused ? 'Play' : 'Pause'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Restart scene movie"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <span className="font-mono text-[11px] text-slate-300 tabular-nums whitespace-nowrap">
                {formatTime(elapsedMs)} / {formatTime(totalDurationMs)}
              </span>

              {!isEnding && !isDecisionHold && onSkipToDecision && (
                <button
                  type="button"
                  onClick={() => {
                    playSoftClick(muted);
                    stopNarrator();
                    completedRef.current = true;
                    setElapsedMs(totalDurationMs);
                    onSkipToDecision();
                  }}
                  className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-400 px-3 font-semibold text-[#111318] transition-colors hover:bg-emerald-300 whitespace-nowrap shrink-0"
                >
                  <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                  Open Phone Voting
                </button>
              )}
            </div>

            {/* Right Cinema Preferences */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playSoftClick(muted);
                  onToggleVoice();
                }}
                aria-pressed={voiceEnabled}
                aria-label={voiceEnabled ? 'Turn voice narration off' : 'Turn voice narration on'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  voiceEnabled
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {voiceEnabled ? (
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden md:inline">Narrator</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSoftClick(muted);
                  setSubtitlesOn((s) => !s);
                }}
                aria-pressed={subtitlesOn}
                aria-label={subtitlesOn ? 'Hide subtitles' : 'Show subtitles'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  subtitlesOn
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Captions className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Subtitles</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={!muted}
                aria-label={muted ? 'Unmute soundtrack' : 'Mute soundtrack'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                  !muted
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                )}
                <span className="hidden md:inline">Score</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen theater' : 'Enter fullscreen theater'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white shrink-0"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

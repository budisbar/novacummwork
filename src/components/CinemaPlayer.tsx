import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import type { SceneAtmosphere } from '../data/storyData';
import { AtmosphereCanvas } from './AtmosphereCanvas';

interface CinemaPlayerProps {
  sceneId: string;
  image: string;
  imageAlt: string;
  title: string;
  actLabel: string;
  dayTime: string;
  atmosphere: SceneAtmosphere;
  isDecisionHold: boolean;
  hudOverlay?: React.ReactNode;
  decisionOverlay?: React.ReactNode;
}

export function CinemaPlayer({
  sceneId,
  image,
  imageAlt,
  title,
  actLabel,
  dayTime,
  atmosphere,
  isDecisionHold,
  hudOverlay,
  decisionOverlay,
}: CinemaPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const isBroken = brokenSrc === image;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-black ${isFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none border-0'
          : 'h-[calc(100vh-65px)] min-h-[560px]'
        }`}
    >
      {/* Scene Image with Very Slow Subtle Zoom */}
      <motion.div
        key={sceneId}
        initial={{ scale: 1 }}
        animate={{ scale: 1.06 }}
        transition={{ duration: 30, ease: 'linear' }}
        className="absolute inset-0 will-change-transform"
      >
        {!isBroken ? (
          <img
            src={image}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setBrokenSrc(image)}
            className={`h-full w-full object-cover object-center transition-[filter] duration-500 ${isDecisionHold ? 'brightness-[0.38] contrast-[1.08]' : 'brightness-90'
              }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1C212C] via-[#151922] to-[#111318] p-8 text-center">
            <BookOpen className="h-10 w-10 text-amber-400/80" aria-hidden="true" />
            <p className="font-display text-3xl text-white">{title}</p>
          </div>
        )}
      </motion.div>

      {/* Subtle Visual Atmosphere (Purely Visual, Zero Sound) */}
      <AtmosphereCanvas atmosphere={atmosphere} paused={isDecisionHold} />

      {/* High-Contrast Dark Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(0,0,0,0.72)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/80 via-black/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
      />

      {/* Full-Height Structured Overlay Layer (Static Full-Width HUD pinned top, Content below) */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5 lg:px-10 lg:py-6">
        {/* Top Row: Completely Static Full-Width Stress & Promotion Bars */}
        <div className="w-full shrink-0">{hudOverlay}</div>

        {/* Discreet Corner Fullscreen Toggle (hover-only in fullscreen, never pushes HUD) */}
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

        {/* Bottom / Center Content Area */}
        <div className="flex flex-1 flex-col justify-end pb-1">
          <AnimatePresence mode="wait">
            {!isDecisionHold ? (
              <motion.div
                key={`still-caption-${sceneId}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none max-w-6xl space-y-2 pb-2"
              >
                <p
                  style={{ fontSize: 'clamp(1.25rem, 3.4vh, 2.5rem)' }}
                  className="font-mono font-bold tracking-wide text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                >
                  {actLabel} · {dayTime}
                </p>
                <h1
                  style={{ fontSize: 'clamp(2.4rem, 7.2vh, 5.5rem)' }}
                  className="font-display font-bold leading-[1.08] tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
                >
                  {title}
                </h1>
              </motion.div>
            ) : decisionOverlay ? (
              <motion.div
                key={`decision-${sceneId}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="my-auto w-full"
              >
                {decisionOverlay}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

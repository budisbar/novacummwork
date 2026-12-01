import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen } from 'lucide-react';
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
  const [displayedImage, setDisplayedImage] = useState<string>(image);
  const [previousImage, setPreviousImage] = useState<string | null>(null);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  // Keep the previous scene image visible until the next image is 100% loaded & decoded, then cross-fade in.
  useEffect(() => {
    if (image === displayedImage) return;
    let cancelled = false;

    const loader = new Image();
    loader.decoding = 'async';
    loader.src = image;

    const commit = () => {
      if (cancelled) return;
      setPreviousImage(displayedImage);
      setDisplayedImage(image);
      setBrokenSrc(null);
    };

    if (loader.complete && loader.naturalWidth > 0) {
      commit();
      return () => {
        cancelled = true;
      };
    }

    loader.onload = () => {
      if (typeof loader.decode === 'function') {
        loader.decode().then(commit, commit);
      } else {
        commit();
      }
    };
    loader.onerror = () => {
      if (!cancelled) setBrokenSrc(image);
    };

    return () => {
      cancelled = true;
    };
  }, [image, displayedImage]);

  const isBroken = brokenSrc === image;

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* Previous Image Layer (stays visible underneath during cross-fade so screen never flashes blank) */}
      {previousImage && previousImage !== displayedImage && (
        <div className="pointer-events-none absolute inset-0">
          <img
            src={previousImage}
            alt=""
            referrerPolicy="no-referrer"
            className={`h-full w-full scale-[1.03] object-cover object-center transition-[filter] duration-500 ${
              isDecisionHold ? 'brightness-[0.38] contrast-[1.08]' : 'brightness-90'
            }`}
          />
        </div>
      )}

      {/* Active Decoded Scene Image with Smooth Cross-Fade & Very Slow Subtle Zoom */}
      <motion.div
        key={displayedImage}
        initial={{ opacity: previousImage ? 0 : 1, scale: 1 }}
        animate={{ opacity: 1, scale: 1.06 }}
        transition={{
          opacity: { duration: 0.35, ease: 'easeOut' },
          scale: { duration: 30, ease: 'linear' },
        }}
        className="absolute inset-0 will-change-transform"
      >
        {!isBroken ? (
          <img
            src={displayedImage}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setBrokenSrc(displayedImage)}
            className={`h-full w-full object-cover object-center transition-[filter] duration-500 ${
              isDecisionHold ? 'brightness-[0.38] contrast-[1.08]' : 'brightness-90'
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
        {/* Top Row: Completely Static Blended Stress & Promotion Bars */}
        <div className="w-full shrink-0">{hudOverlay}</div>

        {/* Bottom / Center Content Area */}
        <div className="flex flex-1 flex-col justify-end pb-1">
          <AnimatePresence>
            {!isDecisionHold ? (
              <motion.div
                key={`still-caption-${sceneId}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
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

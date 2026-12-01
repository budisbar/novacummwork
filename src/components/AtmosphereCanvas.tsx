import { useEffect, useRef } from 'react';
import type { SceneAtmosphere } from '../data/storyData';

interface AtmosphereCanvasProps {
  atmosphere: SceneAtmosphere;
  paused: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  length?: number;
  phase: number;
}

export function AtmosphereCanvas({ atmosphere, paused }: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedParticles = () => {
      particles = [];
      if (atmosphere === 'rain_burnout') {
        for (let i = 0; i < 110; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: -1.6 - Math.random() * 1.4,
            vy: 9 + Math.random() * 8,
            size: 0.9 + Math.random() * 0.9,
            length: 14 + Math.random() * 18,
            alpha: 0.14 + Math.random() * 0.24,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else if (atmosphere === 'late_night') {
        // Warm desk-lamp dust motes + rising steam wisps
        for (let i = 0; i < 42; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28,
            vy: -0.18 - Math.random() * 0.35,
            size: 1.2 + Math.random() * 2.4,
            alpha: 0.12 + Math.random() * 0.32,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else if (atmosphere === 'fumes') {
        // Erratic anxious floating embers / eye-strain static motes
        for (let i = 0; i < 52; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.45 - Math.random() * 0.65,
            size: 1.4 + Math.random() * 2.5,
            alpha: 0.12 + Math.random() * 0.28,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else if (atmosphere === 'morning_sun' || atmosphere === 'golden_hour') {
        // Sunlit drifting light motes
        for (let i = 0; i < 48; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0.16 + Math.random() * 0.28,
            vy: -0.12 - Math.random() * 0.22,
            size: 1.5 + Math.random() * 3.4,
            alpha: 0.14 + Math.random() * 0.34,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else {
        // Office tension subtle air particles
        for (let i = 0; i < 28; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0.25 + Math.random() * 0.25,
            vy: (Math.random() - 0.5) * 0.15,
            size: 1.2 + Math.random() * 1.8,
            alpha: 0.08 + Math.random() * 0.18,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    resize();
    seedParticles();

    const observer = new ResizeObserver(() => {
      resize();
      seedParticles();
    });
    observer.observe(canvas);

    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (!paused) {
        time += 0.016;
      }

      // 1. Atmospheric lighting washes
      if (atmosphere === 'late_night') {
        const blueFlicker = 0.09 + Math.sin(time * 5.2) * 0.025 + Math.sin(time * 13.7) * 0.012;
        const monitorGrad = ctx.createRadialGradient(
          width * 0.34,
          height * 0.44,
          10,
          width * 0.34,
          height * 0.44,
          width * 0.42,
        );
        monitorGrad.addColorStop(0, `rgba(96, 165, 250, ${blueFlicker})`);
        monitorGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.fillStyle = monitorGrad;
        ctx.fillRect(0, 0, width, height);

        // Warm amber desk lamp breath
        const lampGlow = 0.08 + Math.sin(time * 1.8) * 0.02;
        const lampGrad = ctx.createRadialGradient(
          width * 0.12,
          height * 0.62,
          10,
          width * 0.12,
          height * 0.62,
          width * 0.36,
        );
        lampGrad.addColorStop(0, `rgba(251, 191, 36, ${lampGlow})`);
        lampGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = lampGrad;
        ctx.fillRect(0, 0, width, height);
      } else if (atmosphere === 'fumes') {
        // Subtle heartbeat stress vignette pulse
        const pulse = Math.pow(Math.max(0, Math.sin(time * 3.8)), 4) * 0.16;
        const stressGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          width * 0.22,
          width * 0.5,
          height * 0.5,
          width * 0.68,
        );
        stressGrad.addColorStop(0, 'rgba(0,0,0,0)');
        stressGrad.addColorStop(1, `rgba(220, 38, 38, ${0.08 + pulse})`);
        ctx.fillStyle = stressGrad;
        ctx.fillRect(0, 0, width, height);

        // Cold monitor flicker on left
        const flicker = 0.07 + Math.abs(Math.sin(time * 9.5)) * 0.04;
        const screenGrad = ctx.createRadialGradient(
          width * 0.26,
          height * 0.55,
          10,
          width * 0.26,
          height * 0.55,
          width * 0.35,
        );
        screenGrad.addColorStop(0, `rgba(125, 211, 252, ${flicker})`);
        screenGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = screenGrad;
        ctx.fillRect(0, 0, width, height);
      } else if (atmosphere === 'morning_sun' || atmosphere === 'golden_hour') {
        // Volumetric diagonal sunbeam sweep
        const isGolden = atmosphere === 'golden_hour';
        const beamShift = Math.sin(time * 0.55) * (width * 0.04);
        ctx.save();
        ctx.translate(width * (isGolden ? 0.78 : 0.22) + beamShift, 0);
        ctx.rotate(isGolden ? 0.36 : -0.32);
        const beamGrad = ctx.createLinearGradient(0, 0, 0, height * 1.25);
        beamGrad.addColorStop(
          0,
          isGolden ? 'rgba(251, 191, 36, 0.18)' : 'rgba(254, 240, 138, 0.16)',
        );
        beamGrad.addColorStop(0.65, isGolden ? 'rgba(251, 146, 60, 0.06)' : 'rgba(167, 243, 208, 0.05)');
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-width * 0.18, -height * 0.2, width * 0.36, height * 1.5);
        ctx.restore();
      } else if (atmosphere === 'office_tension') {
        // Slowly drifting glass corridor light band
        const sweepX = ((time * 26) % (width * 1.4)) - width * 0.2;
        const stripGrad = ctx.createLinearGradient(sweepX - 80, 0, sweepX + 80, height * 0.4);
        stripGrad.addColorStop(0, 'rgba(255,255,255,0)');
        stripGrad.addColorStop(0.5, 'rgba(226, 232, 240, 0.065)');
        stripGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = stripGrad;
        ctx.fillRect(0, 0, width, height);
      } else if (atmosphere === 'rain_burnout') {
        // Moody passing headlight/city shimmer across window side
        const shimmer = 0.05 + Math.max(0, Math.sin(time * 0.9)) * 0.05;
        const rainGlow = ctx.createRadialGradient(
          width * 0.24,
          height * 0.32,
          10,
          width * 0.24,
          height * 0.32,
          width * 0.44,
        );
        rainGlow.addColorStop(0, `rgba(148, 163, 184, ${shimmer})`);
        rainGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = rainGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Particles layer
      for (const p of particles) {
        if (!paused) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += 0.03;

          if (atmosphere === 'rain_burnout') {
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * (width + 80);
            }
            if (p.x < -30) {
              p.x = width + 20;
            }
          } else {
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
          }
        }

        if (atmosphere === 'rain_burnout') {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(203, 213, 225, ${p.alpha})`;
          ctx.lineWidth = p.size;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + (p.length || 16));
          ctx.stroke();
        } else {
          const twinkle = 0.65 + Math.sin(p.phase) * 0.35;
          ctx.beginPath();
          const color =
            atmosphere === 'golden_hour'
              ? `rgba(253, 224, 71, ${p.alpha * twinkle})`
              : atmosphere === 'morning_sun'
              ? `rgba(254, 249, 195, ${p.alpha * twinkle})`
              : atmosphere === 'fumes'
              ? `rgba(248, 113, 113, ${p.alpha * twinkle})`
              : atmosphere === 'late_night'
              ? `rgba(252, 211, 77, ${p.alpha * twinkle})`
              : `rgba(226, 232, 240, ${p.alpha * twinkle})`;
          ctx.fillStyle = color;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [atmosphere, paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

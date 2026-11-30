// Procedural Web Audio Cinema Score, Ambient Foley, UI Cues, and Narrator Speech

export type SceneAtmosphere =
  | 'late_night'
  | 'fumes'
  | 'morning_sun'
  | 'office_tension'
  | 'rain_burnout'
  | 'golden_hour';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSoftClick(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);

  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playCountdownBeep(secondsLeft: number, muted: boolean): void {
  if (muted || secondsLeft < 1 || secondsLeft > 3) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const freq = secondsLeft === 1 ? 880 : 660;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}

export function playChoiceSound(tone: 'overwork' | 'rest' | 'neutral', muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (tone === 'rest') {
    const freqs = [392.0, 493.88, 587.33];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  } else if (tone === 'overwork') {
    const freqs = [220, 185];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  } else {
    playSoftClick(false);
  }
}

export function playEndingSound(
  outcome: 'fired' | 'rescued' | 'burnout' | 'warning' | 'learning' | 'ready',
  muted: boolean,
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chords: Record<typeof outcome, number[]> = {
    fired: [196.0, 185.0, 146.83, 110.0],
    rescued: [329.63, 392.0, 523.25, 659.25],
    burnout: [220.0, 207.65, 164.81],
    warning: [261.63, 293.66, 329.63],
    learning: [329.63, 392.0, 493.88],
    ready: [392.0, 493.88, 587.33, 783.99],
  };

  chords[outcome].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = outcome === 'burnout' || outcome === 'fired' ? 'sawtooth' : 'triangle';
    const start = now + idx * 0.12;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.06, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.9);
  });
}

// Persistent ambient cinema soundtrack & foley controller
class CinemaSoundtrackEngine {
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private tickInterval: number | null = null;
  private currentKey: string | null = null;

  public start(atmosphere: SceneAtmosphere, muted: boolean): void {
    if (muted) {
      this.stop();
      return;
    }
    if (this.currentKey === atmosphere) return;
    this.stop();

    const ctx = getAudioContext();
    if (!ctx) return;

    this.currentKey = atmosphere;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.055, now + 0.9);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Harmonic drone pad tailored to the scene's emotional color
    const chords: Record<SceneAtmosphere, number[]> = {
      late_night: [146.83, 220.0, 261.63],       // D minor 7 moody
      fumes: [130.81, 155.56, 196.0],            // C minor tense
      office_tension: [164.81, 220.0, 246.94],   // E sus4 clinical tension
      rain_burnout: [110.0, 164.81, 196.0],      // A minor deep rain
      morning_sun: [196.0, 246.94, 293.66, 369.99], // G maj7 sunlit
      golden_hour: [174.61, 220.0, 261.63, 329.63], // F maj7 warm
    };

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      atmosphere === 'morning_sun' || atmosphere === 'golden_hour' ? 820 : 480,
      now,
    );
    filter.connect(master);
    this.activeNodes.push(filter);

    chords[atmosphere].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1) * 4, now);
      oscGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.22, now);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      this.activeNodes.push(osc, oscGain);
    });

    // Subtle rain bed for rainy burnout scenes
    if (atmosphere === 'rain_burnout') {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = output[i];
        output[i] *= 2.2;
      }

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.setValueAtTime(950, now);
      rainFilter.Q.setValueAtTime(0.7, now);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.32, now);

      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(master);
      rainSource.start(now);
      this.activeNodes.push(rainSource, rainFilter, rainGain);
    }

    // Quiet rhythmic clock tick / heartbeat pulse on late-night & overwork scenes
    if (atmosphere === 'late_night' || atmosphere === 'fumes') {
      const intervalMs = atmosphere === 'fumes' ? 760 : 1050;
      this.tickInterval = window.setInterval(() => {
        if (!this.masterGain || !audioCtx) return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        if (atmosphere === 'fumes') {
          // Low anxious pulse
          osc.type = 'sine';
          osc.frequency.setValueAtTime(78, t);
          osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
          g.gain.setValueAtTime(0.36, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        } else {
          // Soft distant wall clock tick
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1250, t);
          g.gain.setValueAtTime(0.07, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
        }
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.18);
      }, intervalMs);
    }
  }

  public stop(): void {
    if (this.tickInterval !== null) {
      window.clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
    this.currentKey = null;

    if (this.masterGain && audioCtx) {
      const now = audioCtx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      } catch {
        // Ignore ramp errors on closed contexts
      }
    }

    const nodesToClean = this.activeNodes;
    const gainToClean = this.masterGain;
    this.activeNodes = [];
    this.masterGain = null;

    window.setTimeout(() => {
      nodesToClean.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Node may already be stopped
        }
      });
      try {
        gainToClean?.disconnect();
      } catch {
        // Ignore
      }
    }, 220);
  }
}

export const cinemaSoundtrack = new CinemaSoundtrackEngine();

// Optional spoken voiceover narrator using Web Speech API
export function speakNarratorLine(text: string, enabled: boolean, isThought = false): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  if (!enabled || !text.trim()) return;

  try {
    const utterance = new SpeechSynthesisUtterance(text.replace(/[“”"]/g, ''));
    utterance.rate = isThought ? 0.94 : 0.98;
    utterance.pitch = isThought ? 0.96 : 1.0;
    utterance.volume = 0.85;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en/i.test(v.lang) && /natural|google|samantha|daniel/i.test(v.name)) ||
      voices.find((v) => /en/i.test(v.lang));
    if (preferred) {
      utterance.voice = preferred;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully skip if browser speech synthesis is blocked
  }
}

export function stopNarrator(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

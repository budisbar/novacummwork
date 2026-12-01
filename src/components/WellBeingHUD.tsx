import { Flame, TrendingUp } from 'lucide-react';
import {
  WellBeingStats,
  getStressStatus,
  getPromotionStatus,
} from '../data/storyData';

interface StatDeltas {
  stress: number;
  promotion: number;
}

interface WellBeingHUDProps {
  stats: WellBeingStats;
  deltas?: StatDeltas | null;
}

function DeltaBadge({ value, invertGood = false }: { value?: number; invertGood?: boolean }) {
  if (!value) return null;
  const isPositiveOutcome = invertGood ? value < 0 : value > 0;
  const sign = value > 0 ? '+' : '';
  return (
    <span
      style={{ fontSize: 'clamp(0.9rem, 2.1vh, 1.45rem)' }}
      className={`ml-2 inline-flex items-center rounded-lg px-2 py-0.5 font-mono font-extrabold leading-none tabular-nums shadow-md ${
        isPositiveOutcome
          ? 'bg-emerald-500 text-[#0B0D11]'
          : 'bg-rose-500 text-white'
      }`}
    >
      {sign}
      {value}
    </span>
  );
}

export function WellBeingHUD({ stats, deltas }: WellBeingHUDProps) {
  const stressInfo = getStressStatus(stats.stress);
  const promoInfo = getPromotionStatus(stats.promotion);

  return (
    <div
      className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-4 px-2 py-1 sm:grid-cols-2 sm:gap-10"
      aria-label="André's live meters"
    >
      {/* 1. Stress */}
      <div className="flex flex-col justify-between gap-1.5">
        <div className="flex min-h-[clamp(1.6rem,3.2vh,2.2rem)] items-center justify-between gap-3">
          <span
            style={{ fontSize: 'clamp(0.95rem, 2.2vh, 1.5rem)' }}
            className="inline-flex items-center gap-2 font-bold leading-none text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
          >
            <Flame
              className="h-[1.05em] w-[1.05em] shrink-0 text-rose-400 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              aria-hidden="true"
            />
            Stress
          </span>
          <div className="flex items-center">
            <span
              style={{ fontSize: 'clamp(1.05rem, 2.5vh, 1.7rem)' }}
              className="font-mono font-extrabold leading-none text-white tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
            >
              {stats.stress}%
            </span>
            <DeltaBadge value={deltas?.stress} invertGood={true} />
          </div>
        </div>
        <div
          style={{ height: 'clamp(10px, 1.25vh, 14px)' }}
          className="w-full overflow-hidden rounded-full bg-white/25 shadow-[0_2px_10px_rgba(0,0,0,0.7)]"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${stressInfo.barClass}`}
            style={{ width: `${stats.stress}%` }}
          />
        </div>
      </div>

      {/* 2. Promotion chances */}
      <div className="flex flex-col justify-between gap-1.5">
        <div className="flex min-h-[clamp(1.6rem,3.2vh,2.2rem)] items-center justify-between gap-3">
          <span
            style={{ fontSize: 'clamp(0.95rem, 2.2vh, 1.5rem)' }}
            className="inline-flex items-center gap-2 font-bold leading-none text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
          >
            <TrendingUp
              className="h-[1.05em] w-[1.05em] shrink-0 text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              aria-hidden="true"
            />
            Promotion
          </span>
          <div className="flex items-center">
            <span
              style={{ fontSize: 'clamp(1.05rem, 2.5vh, 1.7rem)' }}
              className="font-mono font-extrabold leading-none text-white tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
            >
              {stats.promotion}%
            </span>
            <DeltaBadge value={deltas?.promotion} invertGood={false} />
          </div>
        </div>
        <div
          style={{ height: 'clamp(10px, 1.25vh, 14px)' }}
          className="w-full overflow-hidden rounded-full bg-white/25 shadow-[0_2px_10px_rgba(0,0,0,0.7)]"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${promoInfo.barClass}`}
            style={{ width: `${stats.promotion}%` }}
          />
        </div>
      </div>
    </div>
  );
}

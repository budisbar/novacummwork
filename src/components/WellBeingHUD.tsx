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
      className={`ml-1.5 rounded px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
        isPositiveOutcome
          ? 'bg-emerald-500/20 text-emerald-300'
          : 'bg-rose-500/20 text-rose-300'
      }`}
    >
      {sign}
      {value}%
    </span>
  );
}

export function WellBeingHUD({ stats, deltas }: WellBeingHUDProps) {
  const stressInfo = getStressStatus(stats.stress);
  const promoInfo = getPromotionStatus(stats.promotion);

  return (
    <div
      className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#171A21]/90 p-3 shadow-md backdrop-blur-md sm:grid-cols-2 sm:gap-4"
      aria-label="André's live meters"
    >
      {/* 1. Stress */}
      <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#111318]/70 px-4 py-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <Flame className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            Stress
          </span>
          <div className="flex items-center">
            <span className="font-mono text-sm font-bold text-white tabular-nums">
              {stats.stress}%
            </span>
            <DeltaBadge value={deltas?.stress} invertGood={true} />
          </div>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${stressInfo.barClass}`}
            style={{ width: `${stats.stress}%` }}
          />
        </div>
      </div>

      {/* 2. Promotion chances */}
      <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#111318]/70 px-4 py-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <TrendingUp className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Promotion chances
          </span>
          <div className="flex items-center">
            <span className="font-mono text-sm font-bold text-white tabular-nums">
              {stats.promotion}%
            </span>
            <DeltaBadge value={deltas?.promotion} invertGood={false} />
          </div>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${promoInfo.barClass}`}
            style={{ width: `${stats.promotion}%` }}
          />
        </div>
      </div>
    </div>
  );
}

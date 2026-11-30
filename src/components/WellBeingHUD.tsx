import { BatteryCharging, Flame, Zap } from 'lucide-react';
import {
  WellBeingStats,
  getEnergyStatus,
  getStressStatus,
  getStandingStatus,
} from '../data/storyData';

interface StatDeltas {
  energy: number;
  stress: number;
  workStanding: number;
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
  const energyInfo = getEnergyStatus(stats.energy);
  const stressInfo = getStressStatus(stats.stress);
  const efficiencyInfo = getStandingStatus(stats.workStanding);

  const isHighEfficiency = stats.workStanding >= 72;
  const isCrashing = stats.workStanding < 45;

  return (
    <div
      className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#171A21]/90 p-3 shadow-md backdrop-blur-md sm:grid-cols-3 sm:gap-4"
      aria-label="Leo's live meters"
    >
      {/* 1. Mental Energy */}
      <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#111318]/70 px-3.5 py-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <BatteryCharging className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            Energy
          </span>
          <div className="flex items-center">
            <span className="font-mono text-sm font-bold text-white tabular-nums">
              {stats.energy}%
            </span>
            <DeltaBadge value={deltas?.energy} invertGood={false} />
          </div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${energyInfo.barClass}`}
            style={{ width: `${stats.energy}%` }}
          />
        </div>
      </div>

      {/* 2. Stress Load */}
      <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#111318]/70 px-3.5 py-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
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
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${stressInfo.barClass}`}
            style={{ width: `${stats.stress}%` }}
          />
        </div>
      </div>

      {/* 3. Work Efficiency (-Stress = +Efficiency) */}
      <div
        className={`flex flex-col justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
          isHighEfficiency
            ? 'border-emerald-400/40 bg-emerald-500/10'
            : isCrashing
            ? 'border-rose-400/40 bg-rose-500/10'
            : 'border-amber-400/35 bg-amber-500/10'
        }`}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <Zap className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />
            Work Efficiency
            <span className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-normal text-amber-200 lg:inline">
              -Stress = +Efficiency
            </span>
          </span>
          <div className="flex items-center">
            <span className="font-mono text-sm font-bold text-white tabular-nums">
              {stats.workStanding}%
            </span>
            <DeltaBadge value={deltas?.workStanding} invertGood={false} />
          </div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-black/40">
          <div
            className={`h-full rounded-full transition-all duration-500 ${efficiencyInfo.barClass}`}
            style={{ width: `${stats.workStanding}%` }}
          />
        </div>
      </div>
    </div>
  );
}

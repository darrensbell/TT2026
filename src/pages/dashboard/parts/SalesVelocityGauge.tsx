import React from 'react';
import { SalesVelocityMetric } from '../../../types';
import { formatNumber } from '../../../utils/currency';
import GlassCard from '../../../components/UI/GlassCard';
import { THEME_COLORS } from '../../../utils/theme';
import { Thermometer, Zap } from 'lucide-react';

interface Props {
  data: SalesVelocityMetric;
}

const SalesVelocityGauge: React.FC<Props> = ({ data }) => {
  // [39] Sales Velocity Thermometer
  const percentage = Math.min(data.velocityPercent, 200);
  const isHot = data.velocityPercent >= 100;

  // Calculate thermometer fill height (max 100%)
  const fillHeight = Math.min(percentage, 100);

  // Color scale based on heat
  const getHeatColor = (pct: number) => {
    if (pct > 120) return 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.6)]';
    if (pct >= 100)
      return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]';
    if (pct >= 80) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  return (
    <GlassCard className="h-full flex flex-col p-6 overflow-hidden relative">
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm uppercase tracking-wide">
            Velocity
          </h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Pace vs 30-Day Avg
          </p>
        </div>
        <div
          className={`p-2 rounded-full ${isHot ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
        >
          <Zap className={`w-4 h-4 ${isHot ? 'animate-pulse' : ''}`} />
        </div>
      </div>

      <div className="flex-1 flex items-end gap-6 relative z-10">
        {/* Thermometer Tube */}
        <div className="relative w-8 h-full bg-slate-200 dark:bg-slate-800 rounded-full border border-slate-300 dark:border-slate-700 p-1 flex flex-col justify-end">
          {/* Bulb */}
          <div
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-4 border-white dark:border-slate-900 z-20 ${getHeatColor(data.velocityPercent)}`}
          ></div>

          {/* Liquid */}
          <div
            className={`w-full rounded-full transition-all duration-1000 ease-out ${getHeatColor(data.velocityPercent)}`}
            style={{ height: `${fillHeight}%` }}
          ></div>

          {/* Hash Marks */}
          <div className="absolute inset-0 flex flex-col justify-between py-4 px-1 pointer-events-none opacity-30">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-px bg-slate-400 dark:bg-white w-full"
              ></div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 pb-2">
          <div className="text-4xl font-black text-slate-900 dark:text-white leading-none">
            {data.velocityPercent}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1 mb-4">
            {isHot ? 'Heating Up' : 'Cooling Down'}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Today</span>
              <span className="text-slate-900 dark:text-white font-mono font-bold">
                {formatNumber(data.todaySold)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Avg</span>
              <span className="text-slate-600 dark:text-slate-400 font-mono">
                {formatNumber(data.avgDailySold)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Background Glow - Only in dark mode */}
      <div
        className={`hidden dark:block absolute -bottom-10 -left-10 w-40 h-40 rounded-full blur-[60px] opacity-20 pointer-events-none ${isHot ? 'bg-emerald-500' : 'bg-blue-500'}`}
      ></div>
    </GlassCard>
  );
};

export default SalesVelocityGauge;

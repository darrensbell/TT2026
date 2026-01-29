import React from 'react';
import { formatCurrency } from '../../../utils/currency';
import { Granularity } from '../hooks/useChartData';

interface Props {
  active?: boolean;
  payload?: any[];
  label?: string;
  granularity: Granularity;
}

const ChartTooltip: React.FC<Props> = ({
  active,
  payload,
  label,
  granularity,
}) => {
  if (active && payload && payload.length) {
    const pt = payload[0].payload;
    const dateLabel = new Date(label!).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
    });

    // Detect if simulations are active by checking for mc_p50 presence in the payload source data
    const hasSim = pt.mc_p50 !== undefined && pt.mc_p50 !== null;

    return (
      <div className="bg-slate-900/95 border border-white/10 p-4 rounded-xl shadow-2xl max-w-xs z-50">
        <p className="font-bold text-white mb-3 border-b border-white/10 pb-1">
          {dateLabel}
        </p>

        {/* ACTUALS */}
        <div className="space-y-1 text-xs mb-4">
          <div className="flex justify-between gap-6 text-emerald-400">
            <span>Actual:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.actual_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_actual)}
            </span>
          </div>
        </div>

        {/* TARGET */}
        <div className="space-y-1 text-xs mb-4">
          <div className="flex justify-between gap-6 text-amber-400">
            <span>Required:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.target_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_target)}
            </span>
          </div>
        </div>

        {/* AI */}
        <div className="space-y-1 text-xs mb-4">
          <div className="flex justify-between gap-6 text-pink-400">
            <span>AI Fcst:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.ai_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_ai)}
            </span>
          </div>
        </div>

        {/* SIMULATION */}
        {hasSim && (
          <div className="space-y-1 text-xs pt-3 border-t border-white/10">
            <p className="text-[10px] text-purple-400 font-bold uppercase mb-1">
              Simulated Outcome
            </p>
            <div className="flex justify-between gap-6 text-slate-300">
              <span>Optimistic (P90):</span>
              <span className="font-mono">{formatCurrency(pt.mc_p90)}</span>
            </div>
            <div className="flex justify-between gap-6 text-slate-300">
              <span>Median (P50):</span>
              <span className="font-mono">{formatCurrency(pt.mc_p50)}</span>
            </div>
            <div className="flex justify-between gap-6 text-slate-400">
              <span>Risk (P10):</span>
              <span className="font-mono">{formatCurrency(pt.mc_p10)}</span>
            </div>
          </div>
        )}

        {pt.note && granularity === 'day' && (
          <div className="mt-3 pt-2 border-t border-white/10 text-xs text-slate-400 italic flex items-start gap-2">
            <span className="text-amber-500">●</span>"{pt.note}"
          </div>
        )}
      </div>
    );
  }
  return null;
};

export default ChartTooltip;

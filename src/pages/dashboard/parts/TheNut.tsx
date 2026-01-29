import React from 'react';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency } from '../../../utils/currency';
import { Info } from 'lucide-react';

interface Props {
  revenue: number;
  target: number;
  productionCost?: number; // [13] Real "Nut"
}

const TheNut: React.FC<Props> = ({ revenue, target, productionCost }) => {
  // STRICT LOGIC: Only use productionCost if it exists. Do not guess 70%.
  const hasCost = productionCost && productionCost > 0;
  const breakeven = hasCost ? productionCost : 0;

  // Cap bars for visual sanity
  const widthRecoup = hasCost
    ? (Math.min(revenue, breakeven) / target) * 100
    : 0;
  // If no cost set, "Profit" is conceptually just revenue progress, but we only show the Profit bar if we have passed the Nut
  const widthProfit = hasCost
    ? (Math.max(0, revenue - breakeven) / target) * 100
    : (revenue / target) * 100;

  const breakevenPos = hasCost ? (breakeven / target) * 100 : 0;

  return (
    <GlassCard
      className="p-5 flex flex-col justify-center h-full"
      status={hasCost && revenue >= breakeven ? 'good' : 'neutral'}
    >
      <div className="flex justify-between items-end mb-2">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 group cursor-help">
            The Nut (Recoupment)
            <Info className="w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <div className="text-2xl font-black text-white tabular-nums tracking-tight">
            {formatCurrency(revenue)}
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 font-mono block">
            Budget: {formatCurrency(target)}
          </span>
          <span
            className={`text-[10px] font-bold block ${hasCost ? 'text-amber-500' : 'text-slate-600'}`}
          >
            {hasCost ? `Cost: ${formatCurrency(breakeven)}` : 'Cost: Not Set'}
          </span>
        </div>
      </div>

      <div className="relative h-4 bg-slate-900 rounded-sm overflow-hidden border border-white/5">
        {/* Markers - Only show if cost is set */}
        {hasCost && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/40 z-10 shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            style={{ left: `${Math.min(breakevenPos, 100)}%` }}
            title="Breakeven Point"
          ></div>
        )}

        {/* Recoup Bar (Amber) - Only show if cost is set */}
        {hasCost && (
          <div
            className="absolute top-0 left-0 bottom-0 bg-amber-500 transition-all duration-1000"
            style={{ width: `${widthRecoup}%` }}
          ></div>
        )}

        {/* Profit / Revenue Bar (Green) */}
        <div
          className={`absolute top-0 bottom-0 ${hasCost ? 'bg-emerald-500' : 'bg-indigo-500'} transition-all duration-1000`}
          style={{ left: `${widthRecoup}%`, width: `${widthProfit}%` }}
        ></div>
      </div>

      <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono uppercase">
        <span
          className={
            hasCost && revenue < breakeven
              ? 'text-amber-400 animate-pulse'
              : 'text-slate-500'
          }
        >
          {hasCost
            ? revenue < breakeven
              ? 'Recouping...'
              : 'Recouped'
            : 'Revenue Track'}
        </span>
        {hasCost && revenue > breakeven && (
          <span className="text-emerald-400 font-bold">Profit Zone</span>
        )}
      </div>
    </GlassCard>
  );
};

export default TheNut;

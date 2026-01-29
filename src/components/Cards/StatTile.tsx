// I have read the Governance File
import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import AnimatedCounter from '../UI/AnimatedCounter';
import { formatCurrency, formatNumber } from '../../utils/currency';

interface Props {
  label: string;
  value: number;
  type?: 'currency' | 'number' | 'percent';
  trend?: number;
  icon: LucideIcon;
  variant?: 'indigo' | 'emerald' | 'rose' | 'amber';
  subLabel?: string;
}

const StatTile: React.FC<Props> = ({
  label,
  value,
  type = 'number',
  trend,
  icon: Icon,
  variant = 'indigo',
  subLabel,
}) => {
  const formatter = (v: number) => {
    if (type === 'currency') return formatCurrency(v);
    if (type === 'percent') return `${Math.round(v)}%`;
    return formatNumber(v);
  };

  const variants = {
    indigo: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
    emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
    rose: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
    amber: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
  };

  return (
    <div className="relative overflow-hidden bg-white/[0.03] backdrop-blur-md border border-white/[0.08] rounded-2xl p-5 group transition-all duration-500 hover:bg-white/[0.06] hover:border-white/[0.2]">
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div
          className={`p-2 rounded-xl border transition-all duration-500 group-hover:scale-110 ${variants[variant]}`}
        >
          <Icon className="w-4 h-4" />
        </div>
        {trend !== undefined && (
          <div
            className={`flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full border ${
              trend > 0
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}
          >
            {trend > 0 ? (
              <TrendingUp className="w-2.5 h-2.5" />
            ) : (
              <TrendingDown className="w-2.5 h-2.5" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="relative z-10">
        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">
          {label}
        </p>
        <div className="text-2xl font-black text-white tabular-nums tracking-tighter leading-none mb-2">
          <AnimatedCounter value={value} formatter={formatter} />
        </div>
        {subLabel && (
          <p className="text-[9px] text-blue-200/30 font-bold uppercase tracking-widest flex items-center gap-1.5 truncate">
            <span className="w-1 h-1 rounded-full bg-cyan-500/40"></span>
            {subLabel}
          </p>
        )}
      </div>

      <div className="absolute -right-2 -bottom-2 opacity-[0.02] group-hover:opacity-[0.04] transition-all duration-1000 rotate-12">
        <Icon className="w-24 h-24" />
      </div>
    </div>
  );
};

export default StatTile;

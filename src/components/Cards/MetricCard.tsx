// I have read the Governance File
import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import GlassCard from '../UI/GlassCard';
import AnimatedCounter from '../UI/AnimatedCounter';
import { formatCurrency, formatNumber } from '../../utils/currency';

interface MetricCardProps {
  title: string;
  value: string | number;
  subValue?: string | React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon: LucideIcon;
  variant?: 'red' | 'green' | 'neutral';
  status?: 'good' | 'bad' | 'neutral';
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subValue,
  trend,
  trendValue,
  icon: Icon,
  variant = 'neutral',
  status = 'neutral',
}) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-emerald-500';
    if (trend === 'down') return 'text-red-500';
    return 'text-slate-600';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return TrendingUp;
    if (trend === 'down') return TrendingDown;
    return Minus;
  };

  const getVariantColor = () => {
    if (variant === 'red') return 'red';
    if (variant === 'green') return 'emerald';
    return 'slate';
  };

  const TrendIcon = getTrendIcon();
  const isCurrency = typeof value === 'string' && value.includes('£');
  const isPercent = typeof value === 'string' && value.includes('%');
  const numericValue =
    typeof value === 'number'
      ? value
      : parseFloat(value.toString().replace(/[^0-9.-]+/g, ''));
  const percentFormatter = (v: number) => `${v.toFixed(2)}%`;

  const color = getVariantColor();

  const iconBoxClass = `bg-white/[0.03] border-white/5 text-${color}-600`;

  return (
    <GlassCard
      hoverEffect
      status={status}
      className="flex flex-col justify-between h-full p-4 relative overflow-hidden group"
    >
      <div
        className={`absolute -right-4 -top-4 w-20 h-20 bg-${color}-600 opacity-[0.03] blur-3xl rounded-full group-hover:opacity-[0.08] transition-opacity duration-700`}
      ></div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg border ${iconBoxClass}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <h3
              className={`text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]`}
            >
              {title}
            </h3>
          </div>

          {trend && (
            <div
              className={`flex items-center gap-1 text-[9px] font-black ${getTrendColor()}`}
            >
              <TrendIcon className="w-2.5 h-2.5" />
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        <div>
          <div
            className={`text-2xl font-black text-white tracking-tighter tabular-nums`}
          >
            {!isNaN(numericValue) &&
            (typeof value === 'number' ||
              (typeof value === 'string' && /^[£$]?[0-9,.]+$/.test(value))) ? (
              <AnimatedCounter
                value={numericValue}
                formatter={(v) =>
                  isPercent
                    ? percentFormatter(v)
                    : isCurrency
                      ? formatCurrency(v)
                      : formatNumber(v)
                }
              />
            ) : (
              value
            )}
          </div>
          {subValue && (
            <div
              className={`text-[9px] text-slate-600 font-bold uppercase tracking-widest`}
            >
              {subValue}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default MetricCard;

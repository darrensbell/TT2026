// I have read the Governance File
import React from 'react';
import { RefreshCw, Maximize2, X } from 'lucide-react';

interface GlassCardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  onRefresh?: () => void;
  hoverEffect?: boolean;
  status?: 'good' | 'bad' | 'neutral' | string;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  title,
  className = '',
  onRefresh,
  hoverEffect,
  status,
}) => {
  const statusClasses =
    status === 'bad'
      ? 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
      : status === 'good'
        ? 'border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
        : 'border-white/10';

  const hoverClasses = hoverEffect
    ? 'hover:bg-[#2a3155] hover:border-white/20 transition-all duration-300'
    : '';

  return (
    <div
      className={`bg-[#202542]/90 backdrop-blur-xl rounded-lg border flex flex-col overflow-hidden ${statusClasses} ${hoverClasses} ${className}`}
    >
      {title && (
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-slate-950/20">
          <h3 className="text-[14px] font-bold text-white uppercase tracking-wider leading-none">
            {title}
          </h3>
          <div className="flex items-center gap-3 text-white/30">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="hover:text-blue-400 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
            <button className="hover:text-blue-400 transition-colors">
              <Maximize2 className="w-4 h-4" />
            </button>
            <button className="hover:text-red-400 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <div className="p-8 flex-1 flex flex-col">{children}</div>
    </div>
  );
};

export default GlassCard;

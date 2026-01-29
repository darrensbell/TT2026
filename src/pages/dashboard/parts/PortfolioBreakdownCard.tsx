import React from 'react';
import { TrendingUp, Users, Crown, Medal, ArrowRight } from 'lucide-react';
import * as RRD from 'react-router-dom';
import { DashboardData } from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency, formatNumber } from '../../../utils/formatters';

const { Link } = RRD as any;

interface Props {
  data: DashboardData | null;
  type: 'revenue' | 'tickets';
}

const PortfolioBreakdownCard: React.FC<Props> = ({ data, type }) => {
  if (!data) return null;

  const sorted = [...data.summary].sort((a, b) => {
      const valA = type === 'revenue' ? Number(a.total_gross_value) : Number(a.total_tickets_sold);
      const valB = type === 'revenue' ? Number(b.total_gross_value) : Number(b.total_tickets_sold);
      return valB - valA;
  });

  const totalValue = sorted.reduce((acc, s) => acc + (type === 'revenue' ? Number(s.total_gross_value) : Number(s.total_tickets_sold)), 0);
  const isRevenue = type === 'revenue';
  const barColor = isRevenue ? 'bg-indigo-500' : 'bg-emerald-500';
  const maxValue = sorted.length > 0 ? (type === 'revenue' ? Number(sorted[0].total_gross_value) : Number(sorted[0].total_tickets_sold)) : 0;

  return (
    <GlassCard className="h-full flex flex-col p-0 overflow-hidden" hoverEffect>
        <div className="px-6 py-6 border-b border-white/[0.03] bg-slate-950/20">
            <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                {isRevenue ? 'Portfolio Yield' : 'Portfolio Volume'}
            </h3>
            <div className="text-3xl font-black text-white tabular-nums tracking-tighter">
                {isRevenue ? formatCurrency(totalValue) : formatNumber(totalValue)}
            </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-1 py-2">
            {sorted.map((item, index) => {
                const val = isRevenue ? Number(item.total_gross_value) : Number(item.total_tickets_sold);
                const percentOfMax = maxValue > 0 ? (val / maxValue) * 100 : 0;
                
                return (
                    <Link 
                        key={item.event_name} 
                        to={`/event/${encodeURIComponent(item.event_name || '')}`}
                        className="group block px-5 py-3 rounded-xl transition-all duration-300 hover:bg-white/[0.03]"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-baseline">
                                <div className="flex items-center gap-3 min-w-0">
                                   <span className="text-[9px] font-mono text-slate-600 font-bold">{String(index + 1).padStart(2, '0')}</span>
                                   <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors truncate pr-3">
                                       {item.event_name}
                                   </span>
                                </div>
                                <span className={`font-mono text-[10px] font-bold transition-colors ${isRevenue ? 'text-slate-500 group-hover:text-indigo-400' : 'text-slate-500 group-hover:text-emerald-400'}`}>
                                    {isRevenue ? formatCurrency(val) : formatNumber(val)}
                                </span>
                            </div>
                            <div className="h-[1.5px] w-full bg-white/[0.03] rounded-full overflow-hidden">
                                <div 
                                    className={`h-full ${barColor} opacity-20 group-hover:opacity-60 transition-all duration-700 ease-out`}
                                    style={{ width: `${percentOfMax}%` }}
                                ></div>
                            </div>
                        </div>
                    </Link>
                )
            })}
        </div>
        
        <div className="px-6 py-2 bg-slate-950/20 border-t border-white/[0.03] flex justify-between items-center opacity-40">
            <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Active Pipeline</span>
            <ArrowRight className="w-2.5 h-2.5 text-slate-600" />
        </div>
    </GlassCard>
  );
};

export default PortfolioBreakdownCard;
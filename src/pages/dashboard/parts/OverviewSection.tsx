
import React from 'react';
import { Ticket, PoundSterling, Layers, TrendingUp, TrendingDown } from 'lucide-react';
import MetricCard from '../../../components/Cards/MetricCard';
import { formatNumber, formatCurrency } from '../../../utils/currency';

interface OverviewProps {
  metrics: {
    revenueChange: number;
    ticketsChange: number;
    globalOccupancy: number;
    occupancySold: number;
    occupancyCapacity: number;
  };
  totalRevenue: number;
  totalTickets: number;
  aiInsight: string | null;
  loadingAi: boolean;
}

export const OccupancyBar = ({ percent, sold, capacity }: { percent: number; sold: number; capacity: number }) => (
  <div className="w-full mt-2">
    <div className="flex justify-between text-xs mb-1">
      <span className="text-slate-500 dark:text-slate-400">Utilization</span>
      <span className="font-bold text-slate-900 dark:text-slate-200">{percent}%</span>
    </div>
    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden mb-1">
      <div 
         className={`h-full rounded-full transition-all duration-1000 ${
           percent > 80 ? 'bg-emerald-500' : percent > 50 ? 'bg-indigo-500' : 'bg-amber-500'
         }`}
         style={{ width: `${Math.min(percent, 100)}%` }}
      ></div>
    </div>
    <div className="text-[10px] text-slate-500 text-right">
      {formatNumber(sold)} / {formatNumber(capacity)}
    </div>
  </div>
);

const OverviewSection: React.FC<OverviewProps> = ({ metrics, totalRevenue, totalTickets }) => {
  // [25] Sentiment Proxy based on revenue change
  const sentiment = metrics.revenueChange > 10 ? 'Bullish' : metrics.revenueChange < -10 ? 'Bearish' : 'Neutral';
  const SentimentIcon = metrics.revenueChange > 0 ? TrendingUp : TrendingDown;

  return (
    <>
      <div className="mb-8 flex items-baseline justify-between">
         <div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Overview</h2>
           <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              Performance metrics for the selected period.
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                 sentiment === 'Bullish' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' : 
                 sentiment === 'Bearish' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20' : 
                 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}>
                 Market Sentiment: {sentiment}
              </span>
           </p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <MetricCard 
          title="Period Revenue" 
          value={formatCurrency(totalRevenue)} 
          icon={PoundSterling} 
          colorClass="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10"
          subValue="Gross Sales"
          trend={metrics.revenueChange >= 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(metrics.revenueChange)}% vs prev`}
        />
        <MetricCard 
          title="Tickets Sold" 
          value={formatNumber(totalTickets)} 
          icon={Ticket} 
          colorClass="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10"
          subValue="Admissions"
          trend={metrics.ticketsChange >= 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(metrics.ticketsChange)}% vs prev`}
        />
        <MetricCard 
          title="Global Occupancy" 
          value={`${metrics.globalOccupancy}%`} 
          icon={Layers} 
          colorClass="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10"
          subValue={
            <OccupancyBar 
              percent={metrics.globalOccupancy} 
              sold={metrics.occupancySold} 
              capacity={metrics.occupancyCapacity} 
            />
          }
        />
      </div>
    </>
  );
};

export default OverviewSection;

// I have read the Governance File
import React from 'react';
import { formatCurrency, formatNumber } from '../../../utils/formatters';
import { Activity, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';

interface Props {
  yesterdayRevenue: number;
  yesterdayTickets: number;
  revenueChange: number;
  eventCount: number;
}

const WelcomeHero: React.FC<Props> = ({
  yesterdayRevenue,
  yesterdayTickets,
  revenueChange,
  eventCount,
}) => {
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-[#202542] border border-white/10 p-12 mb-10 shadow-2xl">
      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-12">
        <div className="max-w-2xl text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-3 text-cyan-400 font-black uppercase tracking-[0.3em] text-[10px] mb-6">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </div>
            System Live Pulse
          </div>
          <h1 className="text-6xl font-black text-white tracking-tighter mb-6">
            {getGreeting()}, Darren.
          </h1>
          <p className="text-blue-100/60 text-xl font-medium leading-relaxed">
            Portfolio monitoring is active for{' '}
            <strong className="text-white">{eventCount} productions</strong>.
            Market activity detected across all primary nodes.
          </p>
        </div>

        {/* YESTERDAY'S PULSE BOX */}
        <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full lg:w-auto">
          <div className="flex-1 bg-white/[0.03] border border-white/5 p-8 rounded-[2rem] min-w-[260px] backdrop-blur-md">
            <div className="flex items-center gap-2 text-cyan-400/50 font-black uppercase tracking-[0.2em] text-[9px] mb-4">
              <Zap className="w-3.5 h-3.5" /> Yesterday's Intake
            </div>
            <div className="text-4xl font-black text-white tabular-nums tracking-tighter mb-3">
              {formatCurrency(yesterdayRevenue)}
            </div>
            <div
              className={`flex items-center gap-2 text-xs font-black uppercase tracking-widest ${revenueChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}
            >
              {revenueChange >= 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              {Math.abs(revenueChange)}% vs Prior
            </div>
          </div>

          <div className="flex-1 bg-white/[0.03] border border-white/5 p-8 rounded-[2rem] min-w-[220px] backdrop-blur-md">
            <div className="flex items-center gap-2 text-blue-400/50 font-black uppercase tracking-[0.2em] text-[9px] mb-4">
              <Activity className="w-3.5 h-3.5" /> Volume Pulse
            </div>
            <div className="text-4xl font-black text-white tabular-nums tracking-tighter mb-3">
              {formatNumber(yesterdayTickets)}
            </div>
            <p className="text-blue-200/40 text-[10px] font-black uppercase tracking-[0.2em]">
              Tickets Banked
            </p>
          </div>
        </div>
      </div>

      {/* Visual background element */}
      <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
    </div>
  );
};

export default WelcomeHero;

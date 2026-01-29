// I have read the Governance File
import React, { useMemo } from 'react';
import Header from '../../components/Layout/Header';
import StatTile from '../../components/Cards/StatTile';
import EventCard from '../home/parts/EventCard';
import { useDashboardData } from './hooks/useDashboardData';
import { toggleEventFavorite } from '../../services/home/homeService';
import {
  TrendingUp,
  PoundSterling,
  Activity,
  Target,
  Zap,
  Layers,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const Dashboard: React.FC = () => {
  const { data, loadData } = useDashboardData();

  const portfolioStanding = useMemo(() => {
    if (!data)
      return {
        revenue: 0,
        target: 0,
        gap: 0,
        occupancy: 0,
        atp: 0,
        activeCount: 0,
      };

    const activeShows = data.shows.filter((s) => !s.is_archived);
    const totalRev = data.summary.reduce(
      (acc, s) => acc + (Number(s.total_gross_value) || 0),
      0
    );
    const totalTarget = activeShows.reduce(
      (acc, s) => acc + (Number(s.revenue_target) || 0),
      0
    );
    const totalCap = activeShows.reduce(
      (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
      0
    );
    const totalSold = data.summary.reduce(
      (acc, s) => acc + (Number(s.total_tickets_sold) || 0),
      0
    );

    return {
      revenue: totalRev,
      target: totalTarget,
      gap: Math.max(0, totalTarget - totalRev),
      occupancy: totalCap > 0 ? (totalSold / totalCap) * 100 : 0,
      atp: totalSold > 0 ? totalRev / totalSold : 0,
      activeCount: Array.from(new Set(activeShows.map((s) => s.event_name)))
        .length,
    };
  }, [data]);

  const yesterdayMetrics = useMemo(() => {
    if (!data?.dailyStats || data.dailyStats.length === 0) return null;
    const activeStats = data.dailyStats
      .filter((s) => Number(s.daily_tickets) > 0)
      .sort(
        (a, b) =>
          new Date(b.transaction_date).getTime() -
          new Date(a.transaction_date).getTime()
      );
    if (activeStats.length === 0) return null;
    const latest = activeStats[0];
    const prev = activeStats[1] || latest;
    const revDiff = Number(latest.daily_revenue) - Number(prev.daily_revenue);
    return {
      revenue: Number(latest.daily_revenue),
      tickets: Number(latest.daily_tickets),
      diff: revDiff,
      diffPct:
        prev.daily_revenue > 0
          ? Math.round((revDiff / Number(prev.daily_revenue)) * 100)
          : 0,
      date: new Date(latest.transaction_date).toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    };
  }, [data]);

  const onPin = async (eventName: string, isFavorite: boolean) => {
    await toggleEventFavorite(eventName, !isFavorite);
    loadData(true);
  };

  return (
    <div className="h-full flex flex-col font-sans overflow-hidden bg-[#020617]">
      <Header />

      <div className="bg-white/[0.01] border-b border-white/[0.05] px-6 py-1.5 flex items-center justify-between z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-black text-red-600 uppercase tracking-widest">
              Active Ledger
            </span>
            <span className="text-[10px] text-white/40 font-mono">
              {yesterdayMetrics?.date || 'Syncing...'}
            </span>
          </div>
          <div className="h-3 w-px bg-white/5"></div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-bold text-slate-600 uppercase">
                Gross:
              </span>
              <span className="text-xs font-black text-white">
                {formatCurrency(yesterdayMetrics?.revenue || 0)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-bold text-slate-600 uppercase">
                Vol:
              </span>
              <span className="text-xs font-black text-white">
                {formatNumber(yesterdayMetrics?.tickets || 0)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-red-600/10 border border-red-600/20">
            <div className="w-1 h-1 rounded-full bg-red-600 animate-pulse"></div>
            <span className="text-[8px] font-black text-red-600 uppercase tracking-widest">
              Context Active
            </span>
          </div>
          <button
            onClick={() => loadData(true)}
            className="text-white/10 hover:text-white transition-colors"
          >
            <Clock className="w-3 h-3" />
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="max-w-full mx-auto space-y-4">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-[9px] font-black text-red-600 uppercase tracking-[0.5em] mb-1">
                Executive Suite
              </p>
              <h1 className="text-2xl font-black text-white tracking-tighter leading-none uppercase">
                Commercial Intelligence
              </h1>
            </div>
            <div className="text-[8px] font-black text-slate-800 uppercase tracking-[0.4em]">
              ANALYTICS // PORTFOLIO // LIVE
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="md:col-span-2">
              <StatTile
                label="Portfolio Total Gross"
                value={portfolioStanding.revenue}
                type="currency"
                icon={PoundSterling}
                variant="indigo"
                subLabel={`Goal: ${formatCurrency(portfolioStanding.target)}`}
              />
            </div>
            <div className="md:col-span-2">
              <TargetStatTile
                label="Commercial Gap"
                value={portfolioStanding.gap}
                type="currency"
                icon={Target}
                variant="rose"
                subLabel="Budget Remaining"
              />
            </div>
            <div className="md:col-span-2">
              <StatTile
                label="Inventory Utilization"
                value={portfolioStanding.occupancy}
                type="percent"
                icon={Activity}
                variant="amber"
                subLabel={`${portfolioStanding.activeCount} Live Productions`}
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="mb-2 flex justify-between items-end border-b border-white/[0.03] pb-1">
              <h2 className="text-[9px] font-black text-slate-700 tracking-[0.3em] uppercase">
                Production Registry
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
              {data?.summary.map((event) => {
                const eventShows = data.shows.filter(
                  (s) => s.event_name === event.event_name
                );
                const totalRevenueTarget = eventShows.reduce(
                  (sum, s) => sum + (Number(s.revenue_target) || 0),
                  0
                );
                const primaryShowDef = eventShows[0];
                const displayDef = primaryShowDef
                  ? { ...primaryShowDef, revenue_target: totalRevenueTarget }
                  : undefined;

                return (
                  <EventCard
                    key={event.event_name}
                    summary={event}
                    showDef={displayDef}
                    trendData={[]}
                    onPin={() =>
                      onPin(event.event_name!, !!primaryShowDef?.is_favorite)
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Internal mini-component for the red-themed Gap card
const TargetStatTile = (props: any) => <StatTile {...props} variant="rose" />;

export default Dashboard;

// I have read the Governance File
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Header from '../../components/Layout/Header';
import WelcomeHero from './parts/WelcomeHero';
import EventGrid from './parts/EventGrid';
import EventCard from './parts/EventCard';
import StatTile from '../../components/Cards/StatTile';
import ArchivePromptModal from '../../components/Modals/ArchivePromptModal';
import {
  Ticket,
  PoundSterling,
  Activity,
  Target,
  Zap,
  TrendingUp,
} from 'lucide-react';

import {
  getEventSummaries,
  getSalesTrends,
  getDailySalesStats,
} from '../../services/sales/getDashboardMetrics';
import { getAllShows } from '../../services/shows/getShows';
import { toggleEventFavorite } from '../../services/home/homeService';
import {
  getArchivableShows,
  archiveEvent,
  snoozeArchiveEvent,
} from '../../services/shows/archiveService';
import {
  EventSummary,
  ShowDefinition,
  SubtotalByDateEvent,
  ViewDailySalesStats,
} from '../../types';
import { requestCache } from '../../services/requestCache';
import { calculateChange } from '../dashboard/utils/dashboardHelpers';
import { processSalesVelocity } from '../../services/sales/advanced/pacing';

const HomeController: React.FC = () => {
  const [summaries, setSummaries] = useState<EventSummary[]>([]);
  const [shows, setShows] = useState<ShowDefinition[]>([]);
  const [trends, setTrends] = useState<SubtotalByDateEvent[]>([]);
  const [dailyStats, setDailyStats] = useState<ViewDailySalesStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [archiveCandidate, setArchiveCandidate] =
    useState<ShowDefinition | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const date = new Date();
      date.setDate(date.getDate() - 90);
      const startDate = date.toISOString().split('T')[0];

      const [sData, shData, tData, dData] = await Promise.all([
        getEventSummaries(),
        getAllShows(),
        getSalesTrends(startDate),
        getDailySalesStats(),
      ]);

      setSummaries(sData);
      setShows(shData);
      setTrends(tData);
      setDailyStats(dData);

      const candidates = await getArchivableShows(shData);
      if (candidates.length > 0) {
        setArchiveCandidate(candidates[0]);
      }
    } catch (e) {
      console.error('Home load failed', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const onGlobalRefresh = () => {
      requestCache.clear();
      loadData();
    };
    window.addEventListener('sales-data-updated', onGlobalRefresh);
    return () =>
      window.removeEventListener('sales-data-updated', onGlobalRefresh);
  }, [loadData]);

  const portfolioMetrics = useMemo(() => {
    const activeShows = shows.filter((s) => !s.is_archived);
    const activeNames = activeShows.map((s) => s.event_name);
    const activeSummaries = summaries.filter((s) =>
      activeNames.includes(s.event_name || '')
    );

    const totalRev = activeSummaries.reduce(
      (acc, s) => acc + (Number(s.total_gross_value) || 0),
      0
    );
    const totalTix = activeSummaries.reduce(
      (acc, s) => acc + (Number(s.total_tickets_sold) || 0),
      0
    );
    const totalCap = activeShows.reduce(
      (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
      0
    );
    const totalTarget = activeShows.reduce(
      (acc, s) => acc + (Number(s.revenue_target) || 0),
      0
    );

    const latest = dailyStats[0];
    const prev = dailyStats[1];
    const velocity = processSalesVelocity(dailyStats);

    return {
      revenue: totalRev,
      revenueTarget: totalTarget,
      revenueLeft: Math.max(0, totalTarget - totalRev),
      tickets: totalTix,
      occupancy: totalCap > 0 ? (totalTix / totalCap) * 100 : 0,
      atp: totalTix > 0 ? totalRev / totalTix : 0,
      yesterdayRev: Number(latest?.daily_revenue || 0),
      yesterdayTix: Number(latest?.daily_tickets || 0),
      revenueChange: calculateChange(
        Number(latest?.daily_revenue || 0),
        Number(prev?.daily_revenue || 1)
      ),
      eventCount: Array.from(new Set(activeShows.map((s) => s.event_name)))
        .length,
      velocity: velocity.velocityPercent,
    };
  }, [summaries, shows, dailyStats]);

  const archivedEventNames = shows
    .filter((s) => s.is_archived)
    .map((s) => s.event_name);
  const visibleSummaries = summaries.filter(
    (s) => !archivedEventNames.includes(s.event_name || '')
  );
  const getEventTrend = (eventName: string) =>
    trends.filter((t) => t.event_name === eventName);

  return (
    <div className="h-full flex flex-col bg-transparent font-sans overflow-hidden">
      <Header />

      <main className="flex-1 overflow-y-auto scroll-smooth p-8 custom-scrollbar">
        <div className="max-w-[1600px] mx-auto space-y-6">
          <WelcomeHero
            yesterdayRevenue={portfolioMetrics.yesterdayRev}
            yesterdayTickets={portfolioMetrics.yesterdayTix}
            revenueChange={portfolioMetrics.revenueChange}
            eventCount={portfolioMetrics.eventCount}
          />

          {/* COMPACT PRIMARY GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatTile
              label="Portfolio Cumulative Revenue"
              value={portfolioMetrics.revenue}
              type="currency"
              icon={PoundSterling}
              variant="indigo"
              subLabel={`Target: ${portfolioMetrics.revenueTarget.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })}`}
            />
            <StatTile
              label="Revenue Left to Target"
              value={portfolioMetrics.revenueLeft}
              type="currency"
              icon={Target}
              variant="rose"
              subLabel="Portfolio Commercial Gap"
            />
            <StatTile
              label="Global Portfolio Occupancy"
              value={portfolioMetrics.occupancy}
              type="percent"
              icon={Activity}
              variant="amber"
              subLabel="Portfolio Utilization"
            />
          </div>

          {/* COMPACT MOMENTUM GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatTile
              label="Sales Velocity"
              value={portfolioMetrics.velocity}
              type="percent"
              icon={Zap}
              variant="emerald"
              subLabel="Momentum vs 30D Avg"
            />
            <StatTile
              label="Yield Efficiency"
              value={portfolioMetrics.atp}
              type="currency"
              icon={TrendingUp}
              variant="indigo"
              subLabel="Avg Weighted Ticket Price"
            />
            <StatTile
              label="Active Show Count"
              value={portfolioMetrics.eventCount}
              type="number"
              icon={Ticket}
              variant="emerald"
              subLabel="Live Productions"
            />
          </div>

          <div className="pt-8 border-t border-white/5">
            <div className="mb-6 flex justify-between items-end">
              <h2 className="text-2xl font-black text-white tracking-tight">
                Production Registry
              </h2>
              <div className="text-[10px] text-blue-400 uppercase font-black tracking-[0.3em] mb-1">
                Commercial Monitoring Active
              </div>
            </div>

            <EventGrid>
              {visibleSummaries.map((event) => {
                const eventName = event.event_name || '';
                const eventShows = shows.filter(
                  (s) => s.event_name === eventName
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
                    key={eventName}
                    summary={event}
                    showDef={displayDef}
                    trendData={getEventTrend(eventName)}
                    onPin={() =>
                      toggleEventFavorite(
                        eventName,
                        !primaryShowDef?.is_favorite
                      ).then(loadData)
                    }
                  />
                );
              })}
            </EventGrid>
          </div>
        </div>
      </main>

      <ArchivePromptModal
        isOpen={!!archiveCandidate}
        show={archiveCandidate}
        onClose={() => setArchiveCandidate(null)}
        onConfirm={async () => {
          setIsArchiving(true);
          await archiveEvent(archiveCandidate!.event_name);
          setArchiveCandidate(null);
          loadData();
          setIsArchiving(false);
        }}
        onSnooze={() =>
          snoozeArchiveEvent(archiveCandidate!.event_name).then(() =>
            setArchiveCandidate(null)
          )
        }
        isProcessing={isArchiving}
      />
    </div>
  );
};

export default HomeController;

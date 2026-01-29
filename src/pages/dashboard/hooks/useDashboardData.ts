import { useState, useCallback, useEffect } from 'react';
import {
  DashboardData,
  FetchState,
  DashboardTimeRange,
  SubtotalByDateEvent,
  EventSummary,
  MissingShowDefinition,
} from '../../../types';
import { requestCache } from '../../../services/requestCache';
import {
  getEventSummaries,
  getRecentSales,
  getSalesTrends,
  getSalesByChannel,
  getPriceBandMetrics,
  getBookingLeadTime,
  getHourlySalesMetrics,
  getDailySalesStats,
  getShowTimeStats,
} from '../../../services/sales/getDashboardMetrics';
// FIX: Removed non-existent processWeeklyPacing from getAdvancedMetrics imports
import {
  getBasketSizeMetrics,
  processYieldScatter,
  processSalesVelocity,
  processPareto,
  processLostRevenue,
  processPriceBandEfficiency,
  processTimeDeltas,
  processCalendarHeatmap,
  processZeroSalesWithSubtotals,
  processDataFreshness,
} from '../../../services/sales/getAdvancedMetrics';
import { getAllShows } from '../../../services/shows/getShows';
import { getImportLogs } from '../../../services/home/homeService';
import { findGhostShows } from '../../../services/shows/integrity';
import { fetchEventCapacityStats } from '../../../services/analytics/loader';
import {
  getStartDate,
  getPreviousStartDate,
  calculateChange,
} from '../utils/dashboardHelpers';

/**
 * useDashboardData Hook
 * Responsible for orchestrating the multi-source data fetch for the main dashboard.
 */
export const useDashboardData = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [state, setState] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<DashboardTimeRange>('30d');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [ghostShows, setGhostShows] = useState<MissingShowDefinition[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // AI related state placeholders
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setIsRefreshing(true);
      else setState(FetchState.LOADING);

      setError(null);

      try {
        const start = getStartDate(timeRange);
        const prevStart = getPreviousStartDate(timeRange);

        // Parallel Data Fetching from optimized views and services
        const [
          summary,
          recentSales,
          trends,
          prevTrends,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          allShows,
          basketSizes,
          dailyStats,
          showTimeStats,
          capacityStats,
          importLogs,
          ghosts,
        ] = await Promise.all([
          getEventSummaries(),
          getRecentSales(),
          getSalesTrends(start),
          getSalesTrends(prevStart),
          getSalesByChannel(start),
          getPriceBandMetrics(start),
          getBookingLeadTime(start),
          getHourlySalesMetrics(start),
          getAllShows(),
          getBasketSizeMetrics(start),
          getDailySalesStats(),
          getShowTimeStats(),
          fetchEventCapacityStats(),
          getImportLogs(1),
          findGhostShows(),
        ]);

        const activeShows = allShows.filter((s) =>
          includeArchived ? true : !s.is_archived
        );
        const activeEventNames = activeShows.map((s) => s.event_name);

        // Filter data based on selected archive/active show set
        const filteredSummary = summary.filter((s) =>
          activeEventNames.includes(s.event_name || '')
        );
        const filteredTrends = trends.filter((t) =>
          activeEventNames.includes(t.event_name || '')
        );
        const filteredPrevTrends = prevTrends.filter((t) =>
          activeEventNames.includes(t.event_name || '')
        );

        // Aggregate Totals for Comparison Metrics
        const currentRev = filteredTrends.reduce(
          (acc, t) => acc + (Number(t.total_gross_value) || 0),
          0
        );
        const prevRev = filteredPrevTrends.reduce(
          (acc, t) => acc + (Number(t.total_gross_value) || 0),
          0
        );
        const currentTix = filteredTrends.reduce(
          (acc, t) => acc + (Number(t.total_tickets_sold) || 0),
          0
        );
        const prevTix = filteredPrevTrends.reduce(
          (acc, t) => acc + (Number(t.total_tickets_sold) || 0),
          0
        );

        // Run Advanced Processors (Imported from correct service path)
        const yieldScatter = processYieldScatter(filteredSummary, activeShows);
        // FIX: Removed processWeeklyPacing call as it was removed from services
        const weeklyPacing: any[] = [];
        const salesVelocity = processSalesVelocity(dailyStats);
        const pareto = processPareto(filteredSummary);
        const lostRevenue = processLostRevenue(filteredSummary, activeShows);
        const priceBandEfficiency = processPriceBandEfficiency(priceBands);
        const timeDeltas = processTimeDeltas(showTimeStats);
        // FIX: Ensure calendar heatmap points have required 'count' property
        const calendarHeatmap = processCalendarHeatmap(dailyStats).map(
          (pt) => ({
            ...pt,
            count: (pt as any).count || 0,
          })
        );
        const zeroSalesShows = processZeroSalesWithSubtotals(
          activeShows,
          trends
        );
        const latestSystemDate = dailyStats[0]?.transaction_date || null;
        const dataFreshness = processDataFreshness(
          importLogs,
          latestSystemDate
        );

        // Portfolio Occupancy Calculations
        const totalCapacity = activeShows.reduce(
          (acc, s) => acc + (s.venue_total_capacity || 0),
          0
        );
        const totalSold = filteredSummary.reduce(
          (acc, s) => acc + (Number(s.total_tickets_sold) || 0),
          0
        );
        const globalOccupancy =
          totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0;

        setData({
          summary: filteredSummary,
          recentSales,
          trends: filteredTrends,
          shows: activeShows,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          allEventNames: Array.from(
            new Set(allShows.map((s) => s.event_name))
          ).sort(),
          basketSizes,
          yieldScatter,
          weeklyPacing,
          salesVelocity,
          velocity: salesVelocity,
          pareto,
          lostRevenue,
          priceBandEfficiency,
          timeDeltas,
          calendarHeatmap,
          zeroSalesShows,
          dataFreshness,
          ghostShowsCount: ghosts.length,
          dailyStats,
          metrics: {
            revenueChange: calculateChange(currentRev, prevRev),
            ticketsChange: calculateChange(currentTix, prevTix),
            globalOccupancy,
            occupancySold: totalSold,
            occupancyCapacity: totalCapacity,
          },
        });

        setGhostShows(ghosts);
        setState(FetchState.SUCCESS);
      } catch (err: any) {
        console.error('Dashboard Load Error:', err);
        setError(err.message || 'Failed to load dashboard metrics');
        setState(FetchState.ERROR);
      } finally {
        setIsRefreshing(false);
      }
    },
    [timeRange, includeArchived]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    requestCache.clear();
    loadData(true);
  };

  return {
    data,
    state,
    error,
    timeRange,
    setTimeRange,
    includeArchived,
    setIncludeArchived,
    aiInsight,
    loadingAi,
    isRefreshing,
    handleRefresh,
    loadData,
    ghostShows,
    showOnboarding,
    setShowOnboarding,
    setGhostShows,
  };
};

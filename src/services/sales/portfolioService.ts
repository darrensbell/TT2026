import {
  getEventSummaries,
  getRecentSales,
  getSalesTrends,
  getSalesByChannel,
  getPriceBandMetrics,
  getDailySalesStats,
} from './getDashboardMetrics';
import { calculateChange } from '../../pages/dashboard/utils/dashboardHelpers';

/**
 * ITEM 8: The Super-Fetcher Pattern
 * Aggregates all dashboard requirements into a singular request flow.
 */

export const fetchPortfolioContext = async (startDate?: string) => {
  const [summaries, channels, priceBands, daily] = await Promise.all([
    getEventSummaries(),
    getSalesByChannel(startDate),
    getPriceBandMetrics(startDate),
    getDailySalesStats(),
  ]);

  // ITEM 9: Optimized Velocity Logic (Simulated RPC behavior)
  const latestDate = daily[0]?.transaction_date;
  const todaySales =
    daily.find((d) => d.transaction_date === latestDate)?.daily_tickets || 0;
  const thirtyDaySum = daily
    .slice(0, 30)
    .reduce((acc, d) => acc + Number(d.daily_tickets), 0);
  const avgVelocity = thirtyDaySum / 30;

  return {
    summaries,
    channels,
    priceBands,
    velocity: {
      today: Number(todaySales),
      avg: Math.round(avgVelocity),
      pct:
        avgVelocity > 0
          ? Math.round((Number(todaySales) / avgVelocity) * 100)
          : 0,
    },
  };
};

import {
  fetchSummaries,
  fetchPriceBandSummary,
  fetchChannelSummary,
  fetchHourlySales,
  fetchLeadTimeStats,
  fetchDayOfWeekStats,
  fetchShowTimeStats,
  fetchBasketSizeStats,
  fetchDailySalesStats,
  fetchEventCapacityStats,
  fetchLifecycleStats,
} from './loader';
import { getRevenueReport } from './strategies/revenueReports';
import { getAudienceReport } from './strategies/audienceReports';
import { getOperationsReport } from './strategies/operationsReports';
import { getStrategyReport } from './strategies/strategyReports';
import { ReportPayload, AnalyticsData } from './types';

// Re-export type for consumers to avoid breaking imports
export type { ReportPayload };

export const fetchReportData = async (code: string): Promise<ReportPayload> => {
  // Parallel fetch using ONLY optimized views - NO RAW SALES
  const [
    summaries,
    priceBands,
    channels,
    hourlyStats,
    leadTimeStats,
    dowStats,
    showTimeStats,
    basketStats,
    dailyStats,
    capacityStats,
    lifecycleStats,
  ] = await Promise.all([
    fetchSummaries(),
    fetchPriceBandSummary(),
    fetchChannelSummary(),
    fetchHourlySales(),
    fetchLeadTimeStats(),
    fetchDayOfWeekStats(),
    fetchShowTimeStats(),
    fetchBasketSizeStats(),
    fetchDailySalesStats(),
    fetchEventCapacityStats(),
    fetchLifecycleStats(),
  ]);

  const context: AnalyticsData = {
    summaries,
    priceBands,
    channels,
    hourlyStats,
    leadTimeStats,
    dowStats,
    showTimeStats,
    basketStats,
    dailyStats,
    capacityStats,
    lifecycleStats,
  };

  // Ticket Band Report logic
  if (code === 'REV-BANDS') {
    const tableData = priceBands
      .map((pb) => ({
        band: pb.price_band_name,
        tickets: Number(pb.total_tickets),
        revenue: Number(pb.total_revenue),
        atp:
          Number(pb.total_tickets) > 0
            ? Number(pb.total_revenue) / Number(pb.total_tickets)
            : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    return {
      code,
      metricMain: `£${tableData[0]?.atp.toFixed(2) || 0}`,
      metricLabel: 'Highest Band Yield',
      summary:
        'Detailed performance audit of inventory price bands, identifying revenue distribution and volume efficiency.',
      chartType: 'TABLE',
      chartData: tableData,
      columns: ['band', 'tickets', 'revenue', 'atp'],
    };
  }

  // Dispatch to strategy based on prefix
  if (code.startsWith('REV-')) {
    return getRevenueReport(code, context);
  }

  if (code.startsWith('AUD-')) {
    return getAudienceReport(code, context);
  }

  if (code.startsWith('OPS-')) {
    return getOperationsReport(code, context);
  }

  if (code.startsWith('STR-')) {
    return getStrategyReport(code, context);
  }

  throw new Error(`Report code ${code} not implemented.`);
};

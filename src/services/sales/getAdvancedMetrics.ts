import { supabase } from '../../supabaseClient/client';
import { BasketSizeMetric } from '../../types';
import { requestCache } from '../requestCache';

// Export processors from modules
export {
  processYieldScatter,
  processPareto,
  processLostRevenue,
  processPriceBandEfficiency,
} from './advanced/revenue';
export {
  processSalesVelocity,
  processTimeDeltas,
  processCalendarHeatmap,
} from './advanced/pacing';
export {
  processDataFreshness,
  processZeroSalesWithSubtotals,
} from './advanced/inventory';

// Keep async fetcher here or move to a separate fetchers file if needed
export const getBasketSizeMetrics = async (
  startDate?: string
): Promise<BasketSizeMetric[]> => {
  const cacheKey = `dashboard_baskets_view_${startDate || 'all'}`;

  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from('view_basket_size_stats')
      .select('*');

    if (error) {
      console.warn('View view_basket_size_stats not found, returning empty.');
      return [];
    }

    const results: BasketSizeMetric[] = [
      { size: '1 Ticket', count: 0 },
      { size: '2 Tickets', count: 0 },
      { size: '3 Tickets', count: 0 },
      { size: '4+ Tickets', count: 0 },
    ];

    data.forEach((row: any) => {
      const bucket = row.size_bucket;
      const count = Number(row.basket_count || 0);

      const target = results.find((r) => r.size === bucket);
      if (target) {
        target.count = count;
      }
    });

    return results;
  });
};

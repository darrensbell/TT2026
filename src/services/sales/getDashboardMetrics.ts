import { supabase } from '../../supabaseClient/client';
import {
  EventSummary,
  Last7DaysSales,
  SubtotalByDateEvent,
  ChannelData,
  PriceBandMetric,
  BookingLeadTime,
  HourlySalesMetric,
  ViewDailySalesStats,
  ViewShowTimeStats,
} from '../../types';
import { requestCache } from '../requestCache';

export const getEventSummaries = async (): Promise<EventSummary[]> => {
  return requestCache.wrap(
    'dashboard_event_summaries',
    async () => {
      const { data, error } = await supabase
        .from('event_summary')
        .select('*')
        .order('total_gross_value', { ascending: false });

      if (error) throw error;
      return data as EventSummary[];
    },
    60 * 1000
  );
};

export const getRecentSales = async (): Promise<Last7DaysSales[]> => {
  return requestCache.wrap(
    'dashboard_recent_sales',
    async () => {
      const { data, error } = await supabase
        .from('last_7_days_sales')
        .select('*')
        .order('transaction_date', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data as Last7DaysSales[];
    },
    30 * 1000
  );
};

export const getSalesTrends = async (
  startDate?: string
): Promise<SubtotalByDateEvent[]> => {
  const cacheKey = `dashboard_trends_${startDate || 'all'}`;
  return requestCache.wrap(cacheKey, async () => {
    let query = supabase
      .from('subtotal_by_date_event')
      .select('*')
      .order('transaction_date', { ascending: true });

    if (startDate) {
      query = query.gte('transaction_date', startDate);
    } else {
      query = query.limit(5000);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as SubtotalByDateEvent[];
  });
};

export const getSalesByChannel = async (
  startDate?: string
): Promise<ChannelData[]> => {
  const cacheKey = `dashboard_channels_view_${startDate || 'all'}`;
  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from('view_channel_summary')
      .select('channel_name, total_tickets');

    if (error) throw error;

    return data
      .map((row: any) => ({
        name: row.channel_name,
        value: Number(row.total_tickets || 0),
      }))
      .sort((a: any, b: any) => b.value - a.value);
  });
};

export const getPriceBandMetrics = async (
  startDate?: string
): Promise<PriceBandMetric[]> => {
  const cacheKey = `dashboard_pricebands_view_${startDate || 'all'}`;
  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from('view_price_band_summary')
      .select('price_band_name, total_revenue, total_tickets');

    if (error) throw error;

    return data
      .map((row: any) => ({
        name: row.price_band_name,
        revenue: Number(row.total_revenue || 0),
        tickets: Number(row.total_tickets || 0),
      }))
      .sort((a: any, b: any) => b.revenue - a.revenue);
  });
};

export const getBookingLeadTime = async (
  startDate?: string
): Promise<BookingLeadTime[]> => {
  const cacheKey = `dashboard_leadtime_view_${startDate || 'all'}`;
  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from('view_lead_time_stats')
      .select('*');

    if (error) throw error;

    const buckets: Record<string, number> = {
      'Same Day': 0,
      '1-3 Days': 0,
      '4-7 Days': 0,
      '8-14 Days': 0,
      '15-30 Days': 0,
      '31-90 Days': 0,
      '90+ Days': 0,
    };

    const bucketOrder: Record<string, number> = {
      'Same Day': 1,
      '1-3 Days': 2,
      '4-7 Days': 3,
      '8-14 Days': 4,
      '15-30 Days': 5,
      '31-90 Days': 6,
      '90+ Days': 7,
    };

    data.forEach((row: any) => {
      const days = Number(row.days_in_advance);
      const count = Number(row.ticket_count);
      if (days <= 0) buckets['Same Day'] += count;
      else if (days <= 3) buckets['1-3 Days'] += count;
      else if (days <= 7) buckets['4-7 Days'] += count;
      else if (days <= 14) buckets['8-14 Days'] += count;
      else if (days <= 30) buckets['15-30 Days'] += count;
      else if (days <= 90) buckets['31-90 Days'] += count;
      else buckets['90+ Days'] += count;
    });

    return Object.entries(buckets)
      .map(([bucket, tickets]) => ({
        bucket,
        tickets,
        order: bucketOrder[bucket],
      }))
      .sort((a: any, b: any) => a.order - b.order);
  });
};

export const getHourlySalesMetrics = async (
  startDate?: string
): Promise<HourlySalesMetric[]> => {
  const cacheKey = `dashboard_hourly_view_${startDate || 'all'}`;
  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from('view_hourly_sales')
      .select('*');
    if (error) throw error;
    return data
      .map((row: any) => ({
        hour: Number(row.hour_of_day),
        tickets: Number(row.total_tickets),
        revenue: Number(row.total_revenue),
      }))
      .sort((a: any, b: any) => a.hour - b.hour);
  });
};

export const getDailySalesStats = async (): Promise<ViewDailySalesStats[]> => {
  return requestCache.wrap('dashboard_daily_stats', async () => {
    const { data, error } = await supabase
      .from('view_daily_sales_stats')
      .select('*')
      .order('transaction_date', { ascending: false });
    if (error) return [];
    return data as ViewDailySalesStats[];
  });
};

export const getShowTimeStats = async (): Promise<ViewShowTimeStats[]> => {
  return requestCache.wrap('dashboard_showtime_stats', async () => {
    const { data, error } = await supabase
      .from('view_show_time_stats')
      .select('*');
    if (error) return [];
    return data as ViewShowTimeStats[];
  });
};

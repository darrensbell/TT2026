// I have read the Governance File
import { supabase } from '../supabaseClient/client';
import { EventSummary, Last7DaysSales, SubtotalByDateEvent } from '../types';

export const salesService = {
  getSummaries: async (): Promise<EventSummary[]> => {
    const { data, error } = await supabase
      .from('event_summary')
      .select('*')
      .order('total_gross_value', { ascending: false });
    if (error) throw error;
    return data;
  },

  getRecent: async (limit = 20): Promise<Last7DaysSales[]> => {
    const { data, error } = await supabase
      .from('last_7_days_sales')
      .select('*')
      .order('transaction_date', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  getTrends: async (startDate?: string): Promise<SubtotalByDateEvent[]> => {
    let query = supabase
      .from('subtotal_by_date_event')
      .select('*')
      .order('transaction_date', { ascending: true });
    if (startDate) query = query.gte('transaction_date', startDate);
    const { data, error } = await query.limit(5000);
    if (error) throw error;
    return data;
  },

  getEventDetail: async (eventName: string) => {
    const [
      summary,
      history,
      transactions,
      shows,
      perfDates,
      priceBandsRaw,
      metadata,
    ] = await Promise.all([
      supabase
        .from('event_summary')
        .select('*')
        .eq('event_name', eventName)
        .single(),
      supabase
        .from('subtotal_by_date_event')
        .select('*')
        .eq('event_name', eventName)
        .order('transaction_date', { ascending: true }),
      supabase
        .from('last_7_days_sales')
        .select('*')
        .eq('event_name', eventName)
        .order('transaction_date', { ascending: false })
        .limit(50),
      supabase.from('shows').select('*').eq('event_name', eventName),
      // RESILIENT: Check for either performance column to find the start date
      supabase
        .from('sales')
        .select('performance_date, performance_date_time')
        .eq('event_name', eventName)
        .or('performance_date.not.is.null,performance_date_time.not.is.null')
        .order('performance_date', { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('view_price_band_summary')
        .select('*')
        .eq('event_name', eventName),
      supabase
        .from('show_metadata')
        .select('manual_opening_date')
        .eq('event_name', eventName)
        .maybeSingle(),
    ]);

    const salesHistory = history.data || [];
    const showDefs = shows.data || [];

    let priceBands = priceBandsRaw.data || [];
    if (priceBands.length === 0) {
      const { data: rawSales } = await supabase
        .from('sales')
        .select('price_band_name, sold_tickets, sold_gross_value')
        .eq('event_name', eventName);
      const bandMap = new Map();
      rawSales?.forEach((s: any) => {
        const name = s.price_band_name || 'Standard';
        const curr = bandMap.get(name) || { name, tickets: 0, revenue: 0 };
        curr.tickets += Number(s.sold_tickets || 0);
        curr.revenue += Number(s.sold_gross_value || 0);
        bandMap.set(name, curr);
      });
      priceBands = Array.from(bandMap.values());
    }

    // Performance Date Prioritization:
    // 1. Manual User Override (show_metadata)
    // 2. Earliest actual performance timestamp found in sales ledger (performance_date)
    // 3. Fallback to performance_date_time if performance_date is null
    const firstPerformanceDate =
      metadata.data?.manual_opening_date ||
      perfDates.data?.performance_date ||
      (perfDates.data?.performance_date_time
        ? perfDates.data.performance_date_time.split('T')[0]
        : null);

    const stats = showDefs.map((def) => {
      const totalSold = Number(summary.data?.total_tickets_sold || 0);
      const capacity = Number(def.venue_total_capacity || 0);
      return {
        show_time: def.show_time,
        total_sold: totalSold,
        performance_count: 1,
        occupancy_percent:
          capacity > 0 ? Math.round((totalSold / capacity) * 100) : 0,
        average_sold_per_show: totalSold,
      };
    });

    let runningTotal = 0;
    const cumulative = salesHistory.map((d: any) => {
      runningTotal += Number(d.total_gross_value || 0);
      return {
        date: d.transaction_date,
        dailyRevenue: Number(d.total_gross_value || 0),
        cumulativeRevenue: runningTotal,
      };
    });

    return {
      summary: summary.data,
      salesHistory,
      recentTransactions: transactions.data || [],
      shows: showDefs,
      stats,
      cumulative,
      firstPerformanceDate,
      priceBands,
      channels: [],
      cumulativeStacked: { data: [], bands: [] },
    };
  },
};

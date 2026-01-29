import { supabase } from '../supabaseClient/client';
import { EventSummary, SubtotalByDateEvent } from '../types/data-models';

/**
 * ITEM 11: Centralized Revenue Service
 */
export const revenueService = {
  getPortfolioSummary: async (): Promise<EventSummary[]> => {
    const { data, error } = await supabase
      .from('event_summary')
      .select('*')
      .order('total_gross_value', { ascending: false });

    if (error) throw error;
    return data as EventSummary[];
  },

  getGlobalDailyStats: async (startDate?: string): Promise<SubtotalByDateEvent[]> => {
    let query = supabase
      .from('view_daily_sales_stats')
      .select('*')
      .order('transaction_date', { ascending: false });

    if (startDate) {
      query = query.gte('transaction_date', startDate);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as SubtotalByDateEvent[];
  }
};
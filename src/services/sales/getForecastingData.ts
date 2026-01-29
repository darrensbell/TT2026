import { supabase } from '../../supabaseClient/client';
import { DateSalesMetric, ForecastPoint } from '../../ai/forecasting/types';
import { requestCache } from '../requestCache';
import { AiForecastCacheEntry } from '../../types';

export const getDailySalesForEvent = async (
  eventName: string
): Promise<DateSalesMetric[]> => {
  return requestCache.wrap(`forecast_raw_v4_${eventName}`, async () => {
    const { data, error } = await supabase
      .from('subtotal_by_date_event')
      .select('transaction_date, total_tickets_sold, total_gross_value')
      .eq('event_name', eventName)
      .order('transaction_date', { ascending: true });

    if (error) throw error;

    // Map to ViewDailySalesStats interface (transaction_date, daily_tickets, daily_revenue)
    return data.map((d: any) => ({
      transaction_date: d.transaction_date,
      daily_tickets: Number(d.total_tickets_sold || 0),
      daily_revenue: Number(d.total_gross_value || 0),
      transaction_count: 0, // Optional in view, filling with 0 as we don't have it here
    }));
  });
};

export const getEventDateRange = async (
  eventName: string
): Promise<{
  minDate: string | null;
  maxDate: string | null;
  firstPerformance: string | null;
}> => {
  return requestCache.wrap(`event_date_range_v3_${eventName}`, async () => {
    // Helper to get a single date field with sort
    const getDate = async (col: string, asc: boolean) => {
      const { data } = await supabase
        .from('sales')
        .select(col)
        .eq('event_name', eventName)
        .not(col, 'is', null)
        .order(col, { ascending: asc })
        .limit(1)
        .maybeSingle();
      return data ? (data as any)[col] : null;
    };

    // 1. First Transaction (On Sale)
    const firstTxn = await getDate('transaction_date', true);

    // 2. Performance Dates (Check both Date and DateTime columns for robustness)
    let lastPerf = await getDate('performance_date', false);
    if (!lastPerf) {
      const lastPerfDT = await getDate('performance_date_time', false);
      if (lastPerfDT) lastPerf = lastPerfDT.split('T')[0];
    }

    let firstPerf = await getDate('performance_date', true);
    if (!firstPerf) {
      const firstPerfDT = await getDate('performance_date_time', true);
      if (firstPerfDT) firstPerf = firstPerfDT.split('T')[0];
    }

    return {
      minDate: firstTxn || null,
      maxDate: lastPerf || null,
      firstPerformance: firstPerf || null,
    };
  });
};

export const getForecastFromCache = async (
  eventName: string,
  revenueTarget: number
): Promise<AiForecastCacheEntry | null> => {
  // Cache validity duration (e.g., 4 hours)
  const CACHE_DURATION_HOURS = 4;
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - CACHE_DURATION_HOURS);

  const { data, error } = await supabase
    .from('ai_forecast_cache')
    .select('*')
    .eq('event_name', eventName)
    .eq('revenue_target', revenueTarget)
    .gt('created_at', cutoff.toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return null;
  }

  return data as AiForecastCacheEntry | null;
};

export const saveForecastToCache = async (
  eventName: string,
  revenueTarget: number,
  result: { forecasts: ForecastPoint[]; reasoning: string }
) => {
  const { error } = await supabase.from('ai_forecast_cache').upsert(
    {
      event_name: eventName,
      revenue_target: revenueTarget,
      forecast_json: result,
      created_at: new Date().toISOString(),
    },
    { onConflict: 'event_name, revenue_target' }
  );

  if (error) console.error('Failed to save forecast cache:', error);
};

export const deleteForecastCache = async (eventName: string) => {
  // SCORCHED EARTH: Delete ALL cached forecasts for this event.
  // This ensures no stale data remains even if targets changed slightly.
  const { error } = await supabase
    .from('ai_forecast_cache')
    .delete()
    .eq('event_name', eventName);

  if (error) console.warn('Failed to clear forecast cache:', error);
  else console.log(`Deleted forecast cache for ${eventName}`);
};

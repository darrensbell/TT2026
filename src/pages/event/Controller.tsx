// I have read the Governance File
import React, { useEffect, useState, useCallback } from 'react';
import * as RRD from 'react-router-dom';
import EventView from './parts/EventView';
import {
  getEventSummary,
  getEventSalesHistory,
  getEventRecentTransactions,
  getEventPerformanceStats,
  getEventChannels,
  getEventPriceBands,
  getEventCumulativeStack,
} from '../../services/sales/getEventMetrics';
import { getShowsByEvent } from '../../services/shows/getShows';
import { saveShow } from '../../services/shows/manageShows';
import {
  EventDetailData,
  FetchState,
  CumulativeMetric,
  ShowDefinition,
} from '../../types';
import { supabase } from '../../supabaseClient/client';
import { getShowMetadata } from '../../services/analytics/benchmarks';

const { useParams } = RRD as any;

const EventController: React.FC = () => {
  const { eventName } = useParams() as { eventName: string };
  const [data, setData] = useState<EventDetailData | null>(null);
  const [state, setState] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!eventName) {
      setError('No event specified');
      setState(FetchState.ERROR);
      return;
    }

    const decodedName = decodeURIComponent(eventName);
    setState(FetchState.LOADING);
    setError(null);

    try {
      const shows = await getShowsByEvent(decodedName);

      const [
        summary,
        salesHistory,
        recentTransactions,
        stats,
        channels,
        priceBands,
        cumulativeStacked,
        perfRecord,
        metadata,
      ] = await Promise.all([
        getEventSummary(decodedName),
        getEventSalesHistory(decodedName),
        getEventRecentTransactions(decodedName),
        getEventPerformanceStats(decodedName, shows),
        getEventChannels(decodedName),
        getEventPriceBands(decodedName),
        getEventCumulativeStack(decodedName),
        // RESILIENT: Look for either date source
        supabase
          .from('sales')
          .select('performance_date, performance_date_time')
          .eq('event_name', decodedName)
          .or('performance_date.not.is.null,performance_date_time.not.is.null')
          .order('performance_date', { ascending: true })
          .limit(1)
          .maybeSingle(),
        getShowMetadata(decodedName),
      ]);

      if (!summary) {
        throw new Error(`Event '${decodedName}' not found.`);
      }

      let runningTotal = 0;
      const cumulative: CumulativeMetric[] = salesHistory
        .map((item) => {
          const dailyRev = Number(item.total_gross_value || 0);
          runningTotal += dailyRev;
          return {
            date: item.transaction_date || '',
            dailyRevenue: dailyRev,
            cumulativeRevenue: runningTotal,
          };
        })
        .filter((c) => c.date !== '');

      const weeklyPacing: any[] = [];

      // Unified Intelligence Logic: Manual > Performance Record > Null
      const firstPerformanceDate =
        metadata?.manual_opening_date ||
        perfRecord.data?.performance_date ||
        (perfRecord.data?.performance_date_time
          ? perfRecord.data.performance_date_time.split('T')[0]
          : null);

      setData({
        summary,
        salesHistory,
        recentTransactions,
        shows,
        stats,
        cumulative,
        channels,
        priceBands,
        weeklyPacing,
        cumulativeStacked,
        firstPerformanceDate,
      });
      setState(FetchState.SUCCESS);
    } catch (err: any) {
      console.error('Event load error:', err);
      setError(err.message || 'Failed to load event data');
      setState(FetchState.ERROR);
    }
  }, [eventName]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveShow = async (showData: Partial<ShowDefinition>) => {
    try {
      await saveShow(showData);
      loadData();
    } catch (e) {
      console.error('Failed to save show settings:', e);
      throw e;
    }
  };

  return (
    <div className="h-full flex flex-col bg-transparent font-sans">
      <EventView
        eventName={eventName ? decodeURIComponent(eventName) : 'Unknown Event'}
        data={data}
        state={state}
        error={error}
        onRetry={loadData}
        onSaveShow={handleSaveShow}
      />
    </div>
  );
};

export default EventController;

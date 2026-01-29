import { useState, useEffect, useRef } from 'react';
import { getAllShows, getShowsByEvent } from '../../../services/shows/getShows';
import {
  getDailySalesForEvent,
  getEventDateRange,
} from '../../../services/sales/getForecastingData';
import { getDailySalesStats } from '../../../services/sales/getDashboardMetrics';
import { getShowMetadata } from '../../../services/analytics/benchmarks';
import { getLifecycleMetrics } from '../../../services/analytics/lifecycle';
import { ForecastPoint, DateSalesMetric } from '../types';
import { ShowMetadata } from '../../../types';
import { requestCache } from '../../../services/requestCache';
import { executeForecastPipeline } from '../logic/pipeline';

export const useForecasting = (eventName: string) => {
  const [allEventNames, setAllEventNames] = useState<string[]>([]);
  const [isLoadingShows, setIsLoadingShows] = useState(true);

  const [loading, setLoading] = useState(false);
  const [forecastData, setForecastData] = useState<ForecastPoint[]>([]);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [targetRevenueInfo, setTargetRevenueInfo] = useState<{
    target: number;
    isEstimated: boolean;
  } | null>(null);
  const [metadata, setMetadata] = useState<ShowMetadata | null>(null);
  const [showMetadataForm, setShowMetadataForm] = useState(false);
  const [forecastDates, setForecastDates] = useState<{
    opening: Date | null;
    closing: Date | null;
  }>({ opening: null, closing: null });
  const [scenarioFactor, setScenarioFactor] = useState(1.0);
  const [dataQualityScore, setDataQualityScore] = useState(0);
  const [maxRevenue, setMaxRevenue] = useState(0); // Exposed for Chart Ceiling

  const mcContext = useRef<any>(null);

  useEffect(() => {
    setIsLoadingShows(true);
    getAllShows()
      .then((shows) => {
        const activeShows = shows.filter((s) => !s.is_archived);
        const names = Array.from(
          new Set(activeShows.map((s) => s.event_name))
        ).sort();
        setAllEventNames(names);
      })
      .catch((err) => console.error('Failed to load show list:', err))
      .finally(() => setIsLoadingShows(false));
  }, []);

  const runForecast = async (forceRefresh: boolean = false) => {
    if (!eventName) return;
    setLoading(true);
    setForecastData([]);
    setAiReasoning(null);
    setConfigError(null);
    setTargetRevenueInfo(null);
    setDataQualityScore(0);
    setMaxRevenue(0);

    if (forceRefresh) requestCache.clear();

    try {
      const decodedName = decodeURIComponent(eventName);
      const [shows, rawDailyHistory, globalStats, dateRange, meta] =
        await Promise.all([
          getShowsByEvent(decodedName),
          getDailySalesForEvent(decodedName),
          getDailySalesStats(),
          getEventDateRange(decodedName),
          getShowMetadata(decodedName),
        ]);

      setMetadata(meta);
      if (!meta) setShowMetadataForm(true);

      if (!shows || shows.length === 0) {
        setConfigError('Show definition not found.');
        setLoading(false);
        return;
      }

      // Calculate Data Quality Score (Data Density)
      const dataPoints = rawDailyHistory.length;
      const score = Math.min(
        100,
        Math.round((dataPoints / 30) * 15 + (meta ? 20 : 0))
      );
      setDataQualityScore(score);

      const configuredOnSale = shows
        .map((s) => s.on_sale_date)
        .filter(Boolean)
        .sort()[0];
      const earliestOnSale = configuredOnSale || dateRange.minDate;

      if (!earliestOnSale) {
        setConfigError("Missing 'On Sale Date' or transaction history.");
        setLoading(false);
        return;
      }

      const onSale = new Date(earliestOnSale);
      let firstPerfDate: Date;
      if (meta?.manual_opening_date)
        firstPerfDate = new Date(meta.manual_opening_date);
      else if (dateRange.firstPerformance)
        firstPerfDate = new Date(dateRange.firstPerformance);
      else {
        firstPerfDate = new Date(onSale);
        firstPerfDate.setDate(onSale.getDate() + 180);
      }

      let forecastEndDate: Date;
      if (meta?.manual_closing_date)
        forecastEndDate = new Date(meta.manual_closing_date);
      else if (dateRange.maxDate) forecastEndDate = new Date(dateRange.maxDate);
      else forecastEndDate = firstPerfDate;

      if (forecastEndDate < firstPerfDate) forecastEndDate = firstPerfDate;
      setForecastDates({ opening: firstPerfDate, closing: forecastEndDate });

      // DATA PREP (Gap Filling)
      const filledHistory: DateSalesMetric[] = [];
      const loopDate = new Date(earliestOnSale);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      while (loopDate <= today) {
        const dStr = loopDate.toISOString().split('T')[0];
        const existing = rawDailyHistory.find(
          (r) => r.transaction_date === dStr
        );
        filledHistory.push({
          transaction_date: dStr,
          daily_tickets: existing ? existing.daily_tickets : 0,
          daily_revenue: existing ? existing.daily_revenue : 0,
        });
        loopDate.setDate(loopDate.getDate() + 1);
      }

      const totalRev = rawDailyHistory.reduce(
        (acc, d) => acc + Number(d.daily_revenue),
        0
      );
      const totalSold = rawDailyHistory.reduce(
        (acc, d) => acc + Number(d.daily_tickets),
        0
      );

      // Price Hike Simulation
      const baseATP = totalSold > 0 ? totalRev / totalSold : 50;
      const simulatedATP = baseATP * scenarioFactor;

      const totalCapacity = shows.reduce(
        (acc, s) => acc + (Number(s.venue_total_capacity) || 0),
        0
      );
      const remainingInventory = Math.max(0, totalCapacity - totalSold);

      // Theoretical Max
      let maxPotentialRevenue = totalRev + remainingInventory * simulatedATP;

      // GUARDRAIL 3: Reality Check
      // If dynamic pricing pushed current revenue HIGHER than calculated capacity * ATP,
      // we must upgrade the potential to match reality, otherwise the graph breaks.
      maxPotentialRevenue = Math.max(maxPotentialRevenue, totalRev);
      setMaxRevenue(maxPotentialRevenue);

      const totalExplicitTarget = shows.reduce(
        (sum, s) => sum + (Number(s.revenue_target) || 0),
        0
      );
      let baseRevenueTarget =
        totalExplicitTarget > 0
          ? totalExplicitTarget
          : maxPotentialRevenue * 0.9;

      const revenueTarget = baseRevenueTarget;
      setTargetRevenueInfo({
        target: revenueTarget,
        isEstimated: totalExplicitTarget === 0,
      });

      // PIPELINE
      const result = await executeForecastPipeline({
        eventName: decodedName,
        history: filledHistory,
        onSaleDate: onSale,
        firstPerfDate: firstPerfDate,
        forecastEndDate: forecastEndDate,
        revenueTarget: revenueTarget,
        totalRev: totalRev,
        maxPotentialRevenue: maxPotentialRevenue,
        forceRefresh: forceRefresh,
        globalStats: globalStats,
        lifecycleBuckets: await getLifecycleMetrics(
          decodedName,
          earliestOnSale,
          filledHistory
        ),
      });

      setForecastData(result.forecastData);
      setAiReasoning(result.aiReasoning);
      mcContext.current = result.mcContext;
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    allEventNames,
    isLoadingShows,
    loading,
    forecastData,
    aiReasoning,
    configError,
    targetRevenueInfo,
    forecastDates,
    metadata,
    setMetadata,
    showMetadataForm,
    setShowMetadataForm,
    runForecast: () => runForecast(false),
    refreshSimulations: () => runForecast(true),
    scenarioFactor,
    setScenarioFactor,
    dataQualityScore,
    maxRevenue,
  };
};

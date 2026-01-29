import { DateSalesMetric, ForecastPoint, HistoricalAdjustment } from './types';
import { calculateDailyWeight } from './logic/expertRules';
import {
  smoothWeights,
  normalizeForecast,
  WeightedPoint,
} from './logic/expertMath';
import { MarketingEvent } from '../../services/forecasting/rulesService';

/**
 * EXPERT MODEL ENGINE
 * Implements the 18 Rules of Theatre Sales via modular logic.
 */
export const generateExpertForecast = (
  onSaleDateStr: string,
  firstPerfDateStr: string,
  lastPerfDateStr: string | null,
  history: DateSalesMetric[],
  revenueTarget: number, // 100% Target Amount in £
  adjustments: HistoricalAdjustment[] = [],
  tags: string[] = [],
  rulesMap: Record<string, number> = {}, // Dynamic Rules
  timelineEvents: MarketingEvent[] = [], // New Timeline
  maxPotentialRevenue: number = 0 // New: Inventory Ceiling
): ForecastPoint[] => {
  const onSaleDate = new Date(onSaleDateStr);
  const firstPerfDate = new Date(firstPerfDateStr);
  const now = new Date();

  // Normalize dates
  onSaleDate.setHours(0, 0, 0, 0);
  firstPerfDate.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);

  // Determine End Date
  let endDate: Date;
  if (lastPerfDateStr) {
    endDate = new Date(lastPerfDateStr);
  } else {
    endDate = new Date(firstPerfDate);
    endDate.setDate(endDate.getDate() + 1);
  }
  endDate.setHours(0, 0, 0, 0);

  if (endDate < onSaleDate) {
    endDate = new Date(firstPerfDate);
    endDate.setDate(endDate.getDate() + 30);
  }

  // Determine Split Point (Last Actual)
  let lastActualDate = new Date(now);
  if (history.length > 0) {
    // Sort using transaction_date
    const sortedHistory = [...history].sort(
      (a, b) =>
        new Date(a.transaction_date).getTime() -
        new Date(b.transaction_date).getTime()
    );
    lastActualDate = new Date(
      sortedHistory[sortedHistory.length - 1].transaction_date
    );
  }
  lastActualDate.setHours(0, 0, 0, 0);

  // State Tracking
  let state = {
    isStruggling: false,
    isWestEndUnderperforming: false,
    hasCheckedWeek5: false,
  };

  const rawPoints: WeightedPoint[] = [];
  const currentDate = new Date(onSaleDate);

  // --- PASS 1: RAW WEIGHT GENERATION ---
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const actualRecord = history.find((h) => h.transaction_date === dateStr);
    // Map daily_revenue to actualDaily
    const actualDaily = actualRecord
      ? Number(actualRecord.daily_revenue)
      : undefined;

    const result = calculateDailyWeight(
      currentDate,
      onSaleDate,
      firstPerfDate,
      history,
      revenueTarget,
      state,
      adjustments,
      tags,
      rulesMap,
      timelineEvents
    );

    state = result.newState;

    rawPoints.push({
      date: dateStr,
      weight: result.weight,
      actual: actualDaily,
      note: result.note,
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  // --- PASS 2: SMOOTHING ---
  const smoothedPoints = smoothWeights(rawPoints);

  // --- PASS 3: NORMALIZATION ---
  // Default max revenue to target * 1.5 if not provided (safe fallback), though pipeline should provide it
  const ceiling =
    maxPotentialRevenue > 0 ? maxPotentialRevenue : revenueTarget * 1.5;

  return normalizeForecast(
    smoothedPoints,
    history,
    revenueTarget,
    lastActualDate,
    ceiling
  );
};


import { DateSalesMetric, ForecastPoint } from '../types';

export interface WeightedPoint {
  date: string;
  weight: number;
  actual?: number;
  note?: string;
}

// --- SMOOTHING (Gaussian Weighted Moving Average) ---
export const smoothWeights = (points: WeightedPoint[]): WeightedPoint[] => {
  return points.map((pt, i) => {
    let weightedSum = 0;
    let divisor = 0;

    const add = (index: number, factor: number) => {
      if (index >= 0 && index < points.length) {
        weightedSum += points[index].weight * factor;
        divisor += factor;
      }
    };

    // 5-Point Kernel
    add(i - 2, 0.1);
    add(i - 1, 0.2);
    add(i,     0.4);
    add(i + 1, 0.2);
    add(i + 2, 0.1);

    return {
      ...pt,
      weight: divisor > 0 ? weightedSum / divisor : pt.weight
    };
  });
};

// --- NORMALIZATION (Split Logic) ---
export const normalizeForecast = (
  smoothedPoints: WeightedPoint[],
  history: DateSalesMetric[],
  revenueTarget: number,
  lastActualDate: Date,
  maxPotentialRevenue: number // Added Cap
): ForecastPoint[] => {
  
  // A. Static Budget (Original Plan)
  const totalWeightAll = smoothedPoints.reduce((acc, pt) => acc + pt.weight, 0);
  const staticValuePerWeight = totalWeightAll > 0 ? revenueTarget / totalWeightAll : 0;

  // B. Dynamic Requirement (Future Only)
  const totalActualRevenue = history.reduce((acc, h) => acc + Number(h.daily_revenue), 0);
  const remainingRevenueToGet = Math.max(0, revenueTarget - totalActualRevenue);
  
  const futurePoints = smoothedPoints.filter(pt => new Date(pt.date) > lastActualDate);
  const totalFutureWeight = futurePoints.reduce((acc, pt) => acc + pt.weight, 0);
  const dynamicValuePerWeight = totalFutureWeight > 0 ? remainingRevenueToGet / totalFutureWeight : 0;

  // C. Build Forecast Points
  let cumulativeOriginal = 0;
  let cumulativeDynamic = totalActualRevenue; // Start from where we are today

  return smoothedPoints.map(pt => {
      const ptDate = new Date(pt.date);
      const isFuture = ptDate > lastActualDate;

      // 1. Original Plan
      const originalDaily = Math.round(pt.weight * staticValuePerWeight);
      cumulativeOriginal += originalDaily;

      // 2. Required (Target)
      let targetDaily = 0;
      
      if (isFuture) {
          // Check inventory ceiling
          if (cumulativeDynamic >= maxPotentialRevenue) {
             targetDaily = 0; // Sold out
          } else {
             targetDaily = Math.round(pt.weight * dynamicValuePerWeight);
             
             // Cap the daily amount so we don't overshoot total capacity
             if ((cumulativeDynamic + targetDaily) > maxPotentialRevenue) {
                targetDaily = maxPotentialRevenue - cumulativeDynamic;
             }
             
             cumulativeDynamic += targetDaily;
          }
      } else {
          // Past: Show the Original Plan as the "Target" reference
          targetDaily = originalDaily;
      }

      return {
          date: pt.date,
          actual_daily: pt.actual || null,
          expert_daily: null,
          original_daily: originalDaily,
          target_daily: targetDaily,
          ai_daily: null, 
          cumulative_actual: null, 
          cumulative_expert: null,
          cumulative_target: isFuture ? cumulativeDynamic : cumulativeOriginal, 
          cumulative_ai: null,
          note: pt.note
      };
  });
};

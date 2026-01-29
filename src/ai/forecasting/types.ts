
import { ViewDailySalesStats } from '../../types/data-models';

// ForecastPoint remains specific to the Prediction engine as it contains simulation data
export interface ForecastPoint {
  date: string;
  actual_daily: number | null; // Revenue £
  expert_daily: number | null; // Deprecated, maps to target_daily
  original_daily?: number | null; // The static "Day 1" budget plan
  target_daily: number | null; // Revenue £ - The curve required to hit 100% target
  ai_daily: number | null; // Revenue £ - The predicted reality
  
  cumulative_actual: number | null;
  cumulative_expert: number | null;
  cumulative_target: number | null;
  cumulative_ai: number | null;
  
  // Monte Carlo Simulation Data
  mc_p10?: number | null; // Pessimistic (10th Percentile)
  mc_p50?: number | null; // Median (50th Percentile)
  mc_p90?: number | null; // Optimistic (90th Percentile)
  
  note?: string; // e.g., "Pay Day", "Seasonality Drop"
}

export interface ForecastingScenario {
  eventName: string;
  onSaleDate: string;
  firstPerfDate: string;
  totalCapacity: number;
  totalRevenueTarget: number;
  currentSold: number;
  currentRevenue: number;
  forecasts: ForecastPoint[];
  expertConfidence: number;
  aiConfidence: number;
  aiReasoning: string;
}

// Replaced DateSalesMetric with the global View type to prevent schema drift
export type DateSalesMetric = ViewDailySalesStats;

export interface HistoricalAdjustment {
  tag: string;
  category: string;
  impact: number;
  count: number;
}

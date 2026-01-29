import { DateSalesMetric, HistoricalAdjustment } from '../types';
import { MarketingEvent } from '../../../services/forecasting/rulesService';

interface RuleState {
  isStruggling: boolean;
  isWestEndUnderperforming: boolean;
  hasCheckedWeek5: boolean;
}

// Standard algorithm to calculate Western Easter Sunday
const getEasterDate = (year: number): Date => {
  const f = Math.floor;
  const G = year % 19;
  const C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = f(H / 28) * (1 - f(H / 28) * f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + H - I + 2 - C + f(C / 4)) % 7;
  const L = H - I - J;
  const month = 3 + f((L + 40) / 44);
  const day = L + 28 - 31 * f(month / 4);
  
  const d = new Date(year, month - 1, day);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const calculateDailyWeight = (
  currentDate: Date,
  onSaleDate: Date,
  firstPerfDate: Date,
  history: DateSalesMetric[],
  revenueTarget: number,
  state: RuleState,
  adjustments: HistoricalAdjustment[] = [],
  tags: string[] = [],
  rules: Record<string, number> = {},
  timelineEvents: MarketingEvent[] = []
): { weight: number; note: string; newState: RuleState } => {
  // Ensure we are working with midnight time for comparisons
  const checkDate = new Date(currentDate);
  checkDate.setHours(0,0,0,0);
  const checkDateStr = checkDate.toISOString().split('T')[0];
  
  const month = checkDate.getMonth();
  const day = checkDate.getDate();
  const year = checkDate.getFullYear();

  // --- STRICT HOLIDAY CLOSURES (Zero Sales) ---
  if (month === 11 && day === 25) return { weight: 0, note: "Christmas Day (Closed)", newState: state };
  if (month === 0 && day === 1) return { weight: 0, note: "New Year's Day (Closed)", newState: state };
  const easter = getEasterDate(year);
  if (checkDate.getTime() === easter.getTime()) return { weight: 0, note: "Easter Sunday (Closed)", newState: state };

  // --- NORMAL WEIGHT CALCULATION ---
  const daysSinceOnSale = (checkDate.getTime() - onSaleDate.getTime()) / (1000 * 3600 * 24);
  const daysUntilPerf = (firstPerfDate.getTime() - checkDate.getTime()) / (1000 * 3600 * 24);
  
  let note = "";
  let rawWeight = 1.0; 
  const { isStruggling, isWestEndUnderperforming, hasCheckedWeek5 } = state;
  let nextIsWestEndUnderperforming = isWestEndUnderperforming;
  let nextHasCheckedWeek5 = hasCheckedWeek5;

  // --- PHASE CURVES ---
  if (daysSinceOnSale < 2) {
     rawWeight = rules['PHASE_SPIKE'] ?? 100; 
     note = "On-Sale Spike";
  } else if (daysSinceOnSale < 14) {
     const startWeight = rules['PHASE_DECAY'] ?? 20;
     rawWeight = Math.max(1, startWeight - daysSinceOnSale); 
  } else if (daysUntilPerf > 60) {
     rawWeight = rules['PHASE_TROUGH'] ?? 1.5; 
  } else if (daysUntilPerf <= 60 && daysUntilPerf > 30) {
     const peakWeight = rules['PHASE_PEAK'] ?? 12;
     const progress = (60 - daysUntilPerf) / 30; 
     rawWeight = 2 + ((peakWeight - 2) * progress); 
     note = "The Rise (T-60 to T-30)";
  } else if (daysUntilPerf <= 30 && daysUntilPerf > 20) {
     rawWeight = rules['PHASE_PEAK'] ?? 12; 
     note = "Peak Sales Window";
  } else if (daysUntilPerf <= 20 && daysUntilPerf >= 0) {
     const peakWeight = rules['PHASE_PEAK'] ?? 12;
     const decayProgress = (20 - daysUntilPerf) / 20; 
     rawWeight = peakWeight - ((peakWeight * 0.6) * decayProgress);
     note = "Final Approach Decay";
  } else if (daysUntilPerf < 0) {
     rawWeight = rules['PHASE_RUN'] ?? 6; 
  }

  // --- MARKETING TIMELINE EVENTS ---
  const dailyEvents = timelineEvents.filter(e => e.event_date === checkDateStr);
  if (dailyEvents.length > 0) {
     dailyEvents.forEach(evt => {
        rawWeight *= Number(evt.impact_multiplier);
        note = note ? `${note} + ${evt.description}` : evt.description;
     });
  }

  // --- WEEK 5 CHECK ---
  if (daysSinceOnSale >= 35 && !hasCheckedWeek5) {
      const actualsSoFar = history.filter(h => new Date(h.transaction_date) <= checkDate)
                                  .reduce((acc, cur) => acc + Number(cur.daily_revenue), 0);
      if ((actualsSoFar / revenueTarget) < 0.40) {
          nextIsWestEndUnderperforming = true;
      }
      nextHasCheckedWeek5 = true;
  }

  // --- PENALTIES ---
  if (nextIsWestEndUnderperforming) {
      rawWeight *= (rules['WEST_END_DRAG'] ?? 0.6); 
      if (!note) note = "Underperformance Drag";
  }

  // --- CALENDAR MULTIPLIERS ---
  const dow = checkDate.getDay(); 
  if (dow === 2 || dow === 4) rawWeight *= (rules['DOW_TUE_THU'] ?? 1.3); 
  else if (dow === 0 || dow === 1) rawWeight *= (rules['DOW_SUN_MON'] ?? 0.7); 

  if (dow === 5) { 
     const nextWeek = new Date(checkDate);
     nextWeek.setDate(checkDate.getDate() + 7);
     if (checkDate.getMonth() !== nextWeek.getMonth()) {
        rawWeight *= (rules['PAY_DAY'] ?? 1.6); 
        if (!note) note = "Pay Day";
     }
  }

  // --- HISTORICAL LEARNING (CORTEX) ---
  const currentMonthName = checkDate.toLocaleString('default', { month: 'long' });
  const activeTags = [...tags, currentMonthName];
  const relevantAdjustments = adjustments.filter(adj => activeTags.includes(adj.tag));
  
  if (relevantAdjustments.length > 0) {
     const totalImpact = relevantAdjustments.reduce((acc, adj) => acc + adj.impact, 0);
     const multiplier = 1 + (totalImpact / 100);
     if (Math.abs(totalImpact) >= 2) {
        rawWeight *= multiplier;
        const adjNote = `Cortex Adj: ${totalImpact > 0 ? '+' : ''}${totalImpact}%`;
        note = note ? `${note} + ${adjNote}` : adjNote;
     }
  }

  // --- HOLIDAY PERIOD ADJUSTMENTS ---
  if (month === 11 && day >= 24) {
      rawWeight *= (rules['LULL_XMAS_WEEK'] ?? 0.15); 
      if (!note) note = "Holiday Lull";
  } else if (month === 11 && day > 12) {
      rawWeight *= (rules['SLOW_PRE_XMAS'] ?? 0.4); 
  } else if (month === 6 || month === 7) {
      rawWeight *= (rules['SLUMP_SUMMER'] ?? 0.6); 
  }

  return {
    weight: Math.max(0.1, rawWeight),
    note,
    newState: { isStruggling, isWestEndUnderperforming: nextIsWestEndUnderperforming, hasCheckedWeek5: nextHasCheckedWeek5 }
  };
};
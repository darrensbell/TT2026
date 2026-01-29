import { DateSalesMetric } from '../types';
import { calculateDailyWeight } from './expertRules';

/**
 * Monte Carlo Simulation Engine V8 (IRON DOME GUARDRAILS)
 */
export const runMonteCarloSimulation = (
  history: DateSalesMetric[],
  forecastStart: Date,
  forecastEnd: Date,
  currentCumulativeRevenue: number,
  maxPotentialRevenue: number,
  onSaleDate: Date,
  firstPerfDate: Date,
  revenueTarget: number,
  iterations: number = 10000
): Map<string, { p10: number; p50: number; p90: number }> => {
  const sortedHistory = [...history].sort(
    (a, b) =>
      new Date(a.transaction_date).getTime() -
      new Date(b.transaction_date).getTime()
  );
  if (sortedHistory.length < 2) return new Map();

  const startRev = Math.min(currentCumulativeRevenue, maxPotentialRevenue);

  if (startRev >= maxPotentialRevenue) {
    const flatResult = new Map();
    const oneDay = 1000 * 60 * 60 * 24;
    const daysToSimulate = Math.ceil(
      (forecastEnd.getTime() - forecastStart.getTime()) / oneDay
    );
    for (let d = 0; d < daysToSimulate; d++) {
      const date = new Date(forecastStart);
      date.setDate(date.getDate() + d);
      flatResult.set(date.toISOString().split('T')[0], {
        p10: maxPotentialRevenue,
        p50: maxPotentialRevenue,
        p90: maxPotentialRevenue,
      });
    }
    return flatResult;
  }

  const last14 = sortedHistory.slice(-14);
  let sumRecentRevenue = 0;
  let sumRecentWeights = 0;

  const dummyState = {
    isStruggling: false,
    isWestEndUnderperforming: false,
    hasCheckedWeek5: false,
  };

  last14.forEach((day) => {
    sumRecentRevenue += Number(day.daily_revenue);
    const d = new Date(day.transaction_date);
    const w = calculateDailyWeight(
      d,
      onSaleDate,
      firstPerfDate,
      sortedHistory,
      revenueTarget,
      dummyState
    );
    sumRecentWeights += w.weight;
  });

  const basePower =
    sumRecentWeights > 0 ? sumRecentRevenue / sumRecentWeights : 100;

  const oneDay = 1000 * 60 * 60 * 24;
  const daysToSimulate = Math.ceil(
    (forecastEnd.getTime() - forecastStart.getTime()) / oneDay
  );

  if (daysToSimulate <= 0) return new Map();

  const futureWeights: number[] = [];
  const simState = { ...dummyState };
  const cursor = new Date(forecastStart);

  for (let d = 0; d < daysToSimulate; d++) {
    const w = calculateDailyWeight(
      cursor,
      onSaleDate,
      firstPerfDate,
      sortedHistory,
      revenueTarget,
      simState
    );
    futureWeights.push(w.weight);
    cursor.setDate(cursor.getDate() + 1);
  }

  const powerVariances: number[] = [];
  last14.forEach((day) => {
    const d = new Date(day.transaction_date);
    const w = calculateDailyWeight(
      d,
      onSaleDate,
      firstPerfDate,
      sortedHistory,
      revenueTarget,
      { ...dummyState }
    ).weight;
    const dailyPower = w > 0 ? Number(day.daily_revenue) / w : basePower;
    powerVariances.push(Math.pow(dailyPower - basePower, 2));
  });

  const rawStdDev = Math.sqrt(
    powerVariances.reduce((a, b) => a + b, 0) / powerVariances.length
  );
  const minVolatility = basePower * 0.2;
  const powerStdDev = Math.max(rawStdDev, minVolatility);

  const dayBuckets: number[][] = Array(daysToSimulate)
    .fill(null)
    .map(() => []);

  for (let i = 0; i < iterations; i++) {
    let currentRun = startRev;

    const uA = Math.random();
    const uB = Math.random();
    const zSentiment =
      Math.sqrt(-2.0 * Math.log(uA)) * Math.cos(2.0 * Math.PI * uB);
    const marketSentiment = Math.max(0.5, Math.min(1.5, 1 + zSentiment * 0.15));

    let prevShock = 0;

    for (let d = 0; d < daysToSimulate; d++) {
      const headroom = maxPotentialRevenue - currentRun;

      if (headroom <= 1) {
        currentRun = maxPotentialRevenue;
        dayBuckets[d].push(currentRun);
        continue;
      }

      const percentSold = currentRun / maxPotentialRevenue;
      let brakeFactor = 1.0;

      if (percentSold > 0.9) {
        brakeFactor = Math.max(0, (1 - percentSold) * 10);
      }

      const u1 = Math.random();
      const u2 = Math.random();
      const zShock =
        Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);

      let effectiveShock = zShock + prevShock * -0.3;

      if (percentSold > 0.95 && effectiveShock > 0) {
        effectiveShock = 0;
      }

      prevShock = effectiveShock;

      const dailyPowerNoise = effectiveShock * powerStdDev;
      const effectivePower = Math.max(
        0,
        (basePower + dailyPowerNoise) * marketSentiment
      );
      let dailyPrediction = effectivePower * futureWeights[d] * brakeFactor;

      if (dailyPrediction < 0) dailyPrediction = 0;
      if (dailyPrediction > headroom) dailyPrediction = headroom;

      currentRun += dailyPrediction;
      if (currentRun > maxPotentialRevenue) currentRun = maxPotentialRevenue;

      dayBuckets[d].push(currentRun);
    }
  }

  const resultMap = new Map<
    string,
    { p10: number; p50: number; p90: number }
  >();

  for (let d = 0; d < daysToSimulate; d++) {
    const outcomes = dayBuckets[d].sort((a, b) => a - b);

    const p10 = Math.min(
      outcomes[Math.floor(iterations * 0.1)],
      maxPotentialRevenue
    );
    const p50 = Math.min(
      outcomes[Math.floor(iterations * 0.5)],
      maxPotentialRevenue
    );
    const p90 = Math.min(
      outcomes[Math.floor(iterations * 0.9)],
      maxPotentialRevenue
    );

    const date = new Date(forecastStart);
    date.setDate(date.getDate() + d);
    const dateStr = date.toISOString().split('T')[0];

    resultMap.set(dateStr, { p10, p50, p90 });
  }

  return resultMap;
};

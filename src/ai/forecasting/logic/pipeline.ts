
import { DateSalesMetric, ForecastPoint } from '../types';
import { ShowMetadata } from '../../../types';
import { generateExpertForecast } from '../expertModel';
import { runMonteCarloSimulation } from './monteCarlo';
import { generateAiForecast } from '../aiModel';
import { deleteForecastCache, getForecastFromCache, saveForecastToCache } from '../../../services/sales/getForecastingData';
import { LifecycleBucket } from '../../../services/analytics/lifecycle';
import { getLearnedPatterns, getShowMetadata } from '../../../services/analytics/benchmarks';
import { getForecastingRules, getMarketingEvents } from '../../../services/forecasting/rulesService';

interface PipelineInput {
  eventName: string;
  history: DateSalesMetric[];
  onSaleDate: Date;
  firstPerfDate: Date;
  forecastEndDate: Date;
  revenueTarget: number;
  totalRev: number;
  maxPotentialRevenue: number;
  forceRefresh: boolean;
  globalStats: any[]; // Used for AVG daily context
  historicalContext?: any;
  lifecycleBuckets?: LifecycleBucket[];
}

export const executeForecastPipeline = async (input: PipelineInput) => {
  const { 
    eventName, history, onSaleDate, firstPerfDate, forecastEndDate, 
    revenueTarget, totalRev, maxPotentialRevenue, forceRefresh,
    globalStats, historicalContext, lifecycleBuckets
  } = input;

  // 0. Fetch Metadata, Patterns, Rules AND Timeline Events
  const meta = await getShowMetadata(eventName);
  const tags: string[] = [];
  if (meta?.genre) tags.push(meta.genre);
  if (meta?.scale) tags.push(meta.scale);
  
  const months = new Set<string>();
  let cursor = new Date(onSaleDate);
  while(cursor <= forecastEndDate) {
     months.add(cursor.toLocaleString('default', { month: 'long' }));
     cursor.setDate(cursor.getDate() + 30); 
  }
  
  const queryTags = [...tags, ...Array.from(months)];
  
  // PARALLEL FETCH
  const [adjustments, userRules, timelineEvents] = await Promise.all([
     getLearnedPatterns(queryTags),
     getForecastingRules(eventName), // Pass event name for specific rules
     getMarketingEvents(eventName)   // Pass event name for specific timeline
  ]);

  // Convert User Rules to Dictionary
  const rulesMap: Record<string, number> = {};
  userRules.forEach(r => {
     rulesMap[r.rule_key] = Number(r.weight_impact);
  });

  // 1. Expert Forecast (Enhanced with Adjustments, Rules, Timeline & Inventory Ceiling)
  const expertPoints = generateExpertForecast(
    onSaleDate.toISOString(),
    firstPerfDate.toISOString(),
    forecastEndDate.toISOString(), 
    history,
    revenueTarget,
    adjustments,
    tags,
    rulesMap,
    timelineEvents,
    maxPotentialRevenue // Passing the ceiling
  );

  const today = new Date();
  today.setHours(0,0,0,0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const simEndDate = new Date(forecastEndDate);
  if (simEndDate < tomorrow) {
      simEndDate.setDate(tomorrow.getDate() + 1); 
  }

  // 2. Monte Carlo Simulation
  const mcResults = runMonteCarloSimulation(
     history,
     tomorrow,
     simEndDate,
     totalRev,
     maxPotentialRevenue,
     onSaleDate,
     firstPerfDate,
     revenueTarget,
     10000 
  );

  const mergedWithActuals = expertPoints.map(pt => {
     const actual = history.find(d => d.transaction_date === pt.date);
     const mc = mcResults.get(pt.date);
     
     return {
       ...pt,
       actual_daily: actual ? actual.daily_revenue : null, 
       cumulative_actual: null, 
       mc_p10: mc ? mc.p10 : null,
       mc_p50: mc ? mc.p50 : null,
       mc_p90: mc ? mc.p90 : null,
     };
  });
  
  // 3. AI Forecast
  let aiResult: { forecasts: ForecastPoint[], reasoning: string } | null = null;
  const decodedName = decodeURIComponent(eventName);
  const avgGlobalRev = globalStats.length > 0 ? globalStats.reduce((acc, d) => acc + Number(d.daily_revenue || 0), 0) / globalStats.length : 0;

  if (forceRefresh) {
      await deleteForecastCache(decodedName);
  }

  const cached = !forceRefresh ? await getForecastFromCache(decodedName, revenueTarget) : null;
  
  if (cached) {
     console.log("Using Cached AI Forecast");
     aiResult = cached.forecast_json;
  } else {
     console.log("Generating Fresh AI Forecast...");
     const apiKey = (window as any).process?.env?.API_KEY || '';
     
     // Format Rules
     let customContext = userRules.length > 0 
        ? userRules.map(r => `Rule [${r.category}]: ${r.rule_text} (Impact: ${r.weight_impact})`).join('\n')
        : "";

     // Append Timeline Events to Context for AI
     if (timelineEvents.length > 0) {
        customContext += `\n\nMARKETING & PRESS TIMELINE:\n`;
        timelineEvents.forEach(evt => {
           customContext += `- ${evt.event_date}: ${evt.description} [${evt.event_type}] (Expected Impact: ${evt.impact_multiplier}x)\n`;
        });
     }

     aiResult = await generateAiForecast(
        decodedName,
        revenueTarget,
        mergedWithActuals,
        history,
        apiKey,
        { avgDailyRevenue: avgGlobalRev },
        historicalContext,
        lifecycleBuckets,
        customContext // Pass combined context
     );
     
     if (aiResult && aiResult.forecasts.length > 0) {
        await saveForecastToCache(decodedName, revenueTarget, aiResult);
     }
  }

  let finalData = mergedWithActuals;
  if (aiResult) {
    // Merge AI Data but apply Ceiling Clamp
    let runningAiTotal = totalRev;

    finalData = aiResult.forecasts.map(aiPt => {
       const freshPt = mergedWithActuals.find(p => p.date === aiPt.date);
       
       let aiVal = aiPt.ai_daily || 0;
       
       // Cap if history+future exceeds max
       if (freshPt?.actual_daily === null) {
           if (runningAiTotal >= maxPotentialRevenue) {
               aiVal = 0;
           } else if ((runningAiTotal + aiVal) > maxPotentialRevenue) {
               aiVal = maxPotentialRevenue - runningAiTotal;
           }
           runningAiTotal += aiVal;
       }

       return {
          ...aiPt,
          ai_daily: aiVal,
          cumulative_ai: freshPt?.actual_daily !== null ? null : runningAiTotal,
          cumulative_actual: null,
          actual_daily: freshPt?.actual_daily ?? null,
          mc_p10: freshPt?.mc_p10 ?? null,
          mc_p50: freshPt?.mc_p50 ?? null,
          mc_p90: freshPt?.mc_p90 ?? null,
       };
    });
  }

  let intelligenceReasoning = "";
  if (adjustments.length > 0) {
     intelligenceReasoning = `\n\n**Cortex Intelligence Applied:**\n`;
     adjustments.forEach(adj => {
        intelligenceReasoning += `- ${adj.tag} (${adj.category}): ${adj.impact > 0 ? '+' : ''}${adj.impact}% impact based on ${adj.count} verified lessons.\n`;
     });
  }
  
  if (timelineEvents.length > 0) {
     intelligenceReasoning += `\n\n**Timeline Factors:**\n${timelineEvents.length} marketing/press events influenced this curve.`;
  }

  return {
    forecastData: finalData,
    aiReasoning: (aiResult ? aiResult.reasoning : "Using Statistical Forecast (AI Unavailable)") + intelligenceReasoning,
    mcContext: {
        history,
        start: tomorrow,
        end: simEndDate,
        currentRev: totalRev,
        maxRev: maxPotentialRevenue,
        onSaleDate,
        firstPerfDate, 
        revenueTarget
    }
  };
};

import { EventSummary, SalesVelocityMetric } from '../types';
import { LifecycleBucket } from '../services/analytics/lifecycle';

/**
 * ENG-005: AI Token Context Manager
 * Responsible for formatting data context for LLMs.
 */
export class TokenContextManager {
  private static MAX_CONTEXT_CHARS = 3000;

  static compressEventSummaries(
    events: EventSummary[],
    limit: number = 5
  ): string {
    if (!events || events.length === 0)
      return 'There is currently no event data available.';
    const sorted = [...events].sort(
      (a, b) =>
        (Number(b.total_gross_value) || 0) - (Number(a.total_gross_value) || 0)
    );
    const topN = sorted.slice(0, limit);
    const lines = topN.map((e) => {
      const name = e.event_name || 'Unknown Show';
      const rev = Math.round(Number(e.total_gross_value) || 0).toLocaleString();
      return `The show "${name}" has generated £${rev}.`;
    });
    return lines.join('\n');
  }

  static compressVelocity(velocity: SalesVelocityMetric): string {
    return `Current sales velocity is ${velocity.velocityPercent}% of the 30-day average. Today, ${velocity.todaySold} tickets were sold compared to the average of ${velocity.avgDailySold}.`;
  }

  static compressLifecycle(buckets: LifecycleBucket[]): string {
    if (!buckets || buckets.length === 0) return 'No lifecycle data.';
    return buckets
      .filter((b) => b.revenue > 0)
      .map((b) => {
        const label = b.label.split('(')[0].trim();
        const rev = Math.round(b.revenue).toLocaleString();
        return `During the ${label} phase, revenue was £${rev}.`;
      })
      .join('\n');
  }

  static truncate(text: string): string {
    if (text.length <= this.MAX_CONTEXT_CHARS) return text;
    return text.substring(0, this.MAX_CONTEXT_CHARS) + '...[TRUNCATED]';
  }
}

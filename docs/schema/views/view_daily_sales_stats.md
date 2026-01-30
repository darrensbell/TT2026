# View: `view_daily_sales_stats`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description                       |
| :------------------ | :------ | :-------------------------------- |
| `transaction_date`  | date    | The calendar day                  |
| `daily_revenue`     | numeric | Total system revenue on this day  |
| `daily_tickets`     | bigint  | Total system tickets on this day  |
| `transaction_count` | bigint  | Number of individual transactions |

## Business Logic

Aggregates sales by **Transaction Date** across the entire portfolio.

- Used to calculate "Sales Velocity" (How fast are we selling _right now_?).
- Feeds the "Momentum" indicators on the dashboard.
- Different from `subtotal_by_date_event` because this view sums _all events_ together for a system-wide pulse.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/services/sales/advanced/pacing.ts` (Velocity calculation)
- `src/services/analytics/loader.ts`

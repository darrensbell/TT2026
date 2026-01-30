# View: `view_hourly_sales`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description            |
| :------------------ | :------ | :--------------------- |
| `hour_of_day`       | numeric | 0-23 Hour integer      |
| `transaction_count` | bigint  | Number of transactions |
| `total_tickets`     | bigint  | Volume sold            |
| `total_revenue`     | numeric | Revenue generated      |

## Business Logic

Aggregates sales by the hour of the day (UTC adjusted).

- Used to generate "Heatmaps" showing when customers are most active.
- Helps marketing teams time their email blasts and social posts.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/pages/dashboard/parts/HourlySalesChart.tsx`

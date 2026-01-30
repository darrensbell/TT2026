# View: `view_price_band_summary`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description            |
| :------------------ | :------ | :--------------------- |
| `price_band_name`   | text    | Pricing Tier           |
| `transaction_count` | bigint  | Number of transactions |
| `total_tickets`     | bigint  | Volume sold            |
| `total_revenue`     | numeric | Value generated        |

## Business Logic

Aggregates performance by Price Band.

- Feeds the Sunburst chart on the dashboard.
- Identifying which price bands move fastest helps optimizing pricing inventory.

## File Usage

This view is referenced in:

- `src/services/analytics/loader.ts`
- `src/services/sales/getDashboardMetrics.ts`

# View: `subtotal_by_date_event`

**Schema:** `dbce_sales`

## Definition

| Column               | Type    | Description     |
| :------------------- | :------ | :-------------- |
| `transaction_date`   | date    | The day of sale |
| `event_name`         | text    | The production  |
| `total_gross_value`  | numeric | Daily revenue   |
| `total_tickets_sold` | bigint  | Daily volume    |

## Business Logic

The **Speed Layer** for charting.

- Instead of querying millions of rows in `sales` to draw a line chart, the app queries this pre-aggregated view.
- Drastically reduces latency for the "Sales Trend" and "Forecasting" charts.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/services/sales/getEventMetrics.ts`
- `src/services/sales/getForecastingData.ts`
- `src/services/vault/vaultService.ts`

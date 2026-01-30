# View: `view_channel_summary`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description                             |
| :------------------ | :------ | :-------------------------------------- |
| `channel_name`      | text    | Sales Source (e.g. 'Web', 'Box Office') |
| `transaction_count` | bigint  | Volume of transactions                  |
| `total_tickets`     | bigint  | Volume of tickets                       |
| `total_revenue`     | numeric | Total gross revenue                     |

## Business Logic

Aggregates performance by Sales Channel.

- Critical for the "Sales by Channel" pie chart.
- Used by the Cortex AI to determine "Channel Power" (Yield Efficiency per channel).

## File Usage

This view is referenced in:

- `src/services/analytics/loader.ts`
- `src/services/sales/getDashboardMetrics.ts`

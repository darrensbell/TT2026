# View: `last_7_days_sales`

**Schema:** `dbce_sales`

## Definition

| Column                            | Type      | Description     |
| :-------------------------------- | :-------- | :-------------- |
| `id`                              | bigint    | Sales ID        |
| `transaction_date`                | date      | Sale Date       |
| `sold_tickets`                    | integer   | Qty             |
| `sold_gross_value`                | numeric   | Value           |
| `event_name`                      | text      | Production      |
| `show_time`                       | text      | Slot            |
| `transaction_completed_date_time` | timestamp | Exact timestamp |

## Business Logic

Filters the raw `sales` table to the most recent window.

- Used for the "Live Feed" ticker on the dashboard.
- Optimizes performance by pre-filtering millions of historical rows.
- Variants exist for other time windows (yesterday, 30 days, etc.) but follow this same schema.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/services/sales/getEventMetrics.ts`

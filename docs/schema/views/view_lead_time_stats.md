# View: `view_lead_time_stats`

**Schema:** `dbce_sales`

## Definition

| Column            | Type    | Description                           |
| :---------------- | :------ | :------------------------------------ |
| `days_in_advance` | integer | Days between purchase and performance |
| `ticket_count`    | bigint  | Volume sold at this lead time         |
| `total_revenue`   | numeric | Value sold at this lead time          |

## Business Logic

Calculates the booking curve behavior.

- `days_in_advance` = `performance_date` - `transaction_date`.
- Used to categorize sales into "Early Bird", "Standard", and "Last Minute".
- Critical for the "Booking Lead Time" chart on the dashboard.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/services/analytics/strategies/revenueReports.ts`

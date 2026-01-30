# View: `view_day_of_week_stats`

**Schema:** `dbce_sales`

## Definition

| Column          | Type    | Description                |
| :-------------- | :------ | :------------------------- |
| `day_index`     | numeric | 0 (Sun) to 6 (Sat)         |
| `day_name`      | text    | 'Monday', 'Tuesday', etc.  |
| `total_revenue` | numeric | Total revenue for this day |
| `total_tickets` | bigint  | Total tickets for this day |

## Business Logic

Aggregates sales performance by the day of the week the transaction occurred.

- NOTE: This analyzes when the _purchase_ happened, not when the _performance_ happened.
- Used to determine the best days for marketing activity.

## File Usage

This view is referenced in:

- `src/services/analytics/loader.ts`
- `src/pages/dashboard/parts/DayOfWeekChart.tsx`

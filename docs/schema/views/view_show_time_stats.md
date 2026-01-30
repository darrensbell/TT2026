# View: `view_show_time_stats`

**Schema:** `dbce_sales`

## Definition

| Column          | Type    | Description                     |
| :-------------- | :------ | :------------------------------ |
| `show_time`     | text    | 'Matinee', 'Evening', 'Morning' |
| `total_revenue` | numeric | Total revenue for this slot     |
| `total_tickets` | bigint  | Total tickets for this slot     |

## Business Logic

Compares performance between different times of day.

- Used to calculate the "Matinee vs Evening Delta".
- Helps determine if matinees are underperforming relative to evening shows.

## File Usage

This view is referenced in:

- `src/services/analytics/loader.ts`
- `src/services/sales/advanced/pacing.ts`

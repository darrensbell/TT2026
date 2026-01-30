# View: `subtotal_by_event_date_showtime`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type    | Description           |
| :--------------------- | :------ | :-------------------- |
| `event_name`           | text    | Production            |
| `transaction_date`     | date    | Sale Date             |
| `show_time`            | text    | 'Matinee' / 'Evening' |
| `total_tickets_sold`   | bigint  | Volume                |
| `total_comp_tickets`   | bigint  | Comps                 |
| `total_gross_value`    | numeric | Value                 |
| `average_ticket_price` | numeric | ATP                   |

## Business Logic

Granular aggregation used for integrity checks.

- Groups sales by Event + Date + ShowTime.
- Used by the "Ghost Show" detector to identify unique show configurations appearing in sales data that haven't been defined in the `shows` registry.

## File Usage

This view is referenced in:

- `src/services/shows/integrity.ts`

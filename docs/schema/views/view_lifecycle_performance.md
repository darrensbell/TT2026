# View: `view_lifecycle_performance`

**Schema:** `dbce_sales`

## Definition

| Column            | Type    | Description                      |
| :---------------- | :------ | :------------------------------- |
| `event_name`      | text    | Grouping key                     |
| `lifecycle_phase` | text    | e.g., 'Launch Week', 'Long Tail' |
| `total_revenue`   | numeric | Cumulative £ in phase            |
| `total_tickets`   | bigint  | Cumulative Qty in phase          |

## Business Logic

Extracts the "Sales DNA" of a production.

- Phases are calculated relative to `shows.on_sale_date`.
- Used to generate the "Lifecycle DNA" bar charts.

## File Usage

- `src/services/analytics/lifecycle.ts` (Visual data layer)

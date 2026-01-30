# View: `event_summary_by_showtime`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type    | Description                |
| :--------------------- | :------ | :------------------------- |
| `event_name`           | text    | Production Name            |
| `show_time`            | text    | 'Matinee', 'Evening', etc. |
| `total_tickets_sold`   | bigint  | Volume                     |
| `total_comp_tickets`   | bigint  | Complimentary tickets      |
| `total_gross_value`    | numeric | Revenue                    |
| `average_ticket_price` | numeric | Yield                      |

## Business Logic

A more granular version of `event_summary`.

- breaks down performance not just by Production, but by the _type_ of slot.
- Essential for seeing if "Matinees" are dragging down the overall ATP of a production.

## File Usage

This view is referenced in:

- `src/services/sales/getEventMetrics.ts`

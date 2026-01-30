# View: `event_summary`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type    | Description    |
| :--------------------- | :------ | :------------- |
| `event_name`           | text    | Grouping key   |
| `total_tickets_sold`   | bigint  | Sum of sales   |
| `total_gross_value`    | numeric | Sum of revenue |
| `average_ticket_price` | numeric | Calculated ATP |

## Business Logic

Provides a high-level snapshot of every production.

- Used for the Dashboard Home "Cards" and "Top Events" lists.
- Aggregates the entire `sales` table.

## File Usage

This view is referenced in:

- `src/services/sales/getDashboardMetrics.ts`
- `src/services/sales/getEventMetrics.ts`
- `src/services/analytics/loader.ts`

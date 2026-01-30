# View: `view_basket_size_stats`

**Schema:** `dbce_sales`

## Definition

| Column         | Type   | Description                                        |
| :------------- | :----- | :------------------------------------------------- |
| `size_bucket`  | text   | '1 Ticket', '2 Tickets', '3 Tickets', '4+ Tickets' |
| `basket_count` | bigint | Number of transactions fitting this bucket         |

## Business Logic

Analyzes the "Social Composition" of the audience.

- Calculated based on `sold_tickets` per transaction.
- High "1 Ticket" volume implies a different marketing strategy (solo travelers) vs High "4+ Tickets" (families/groups).

## File Usage

This view is referenced in:

- `src/services/analytics/loader.ts`
- `src/services/sales/advanced/audienceReports.ts`

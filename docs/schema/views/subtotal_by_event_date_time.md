# View: `subtotal_by_event_date_time`

**Schema:** `dbce_sales`

## Definition

| Column                   | Type    | Description                          |
| :----------------------- | :------ | :----------------------------------- |
| `event_name`             | text    | Production                           |
| `transaction_date`       | date    | Sale Date                            |
| `performance_start_time` | time    | Specific start time (e.g., 19:30:00) |
| `total_tickets_sold`     | bigint  | Volume                               |
| `total_gross_value`      | numeric | Value                                |

## Business Logic

The most granular aggregation available before hitting raw rows.

- Groups by specific performance start times rather than generic 'Matinee' buckets.
- Used for deep-dive operational analysis where specific start times might impact sales (e.g. 7:00pm vs 7:30pm starts).

## File Usage

This view is referenced in:

- `src/services/sales/getAdvancedMetrics.ts`

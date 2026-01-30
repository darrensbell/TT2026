# View: `view_event_capacity_stats`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type   | Description                              |
| :--------------------- | :----- | :--------------------------------------- |
| `event_name`           | text   | Primary key                              |
| `total_event_capacity` | bigint | Sum of all seats across all performances |
| `total_performances`   | bigint | Count of shows found in ledger           |

## Business Logic

Essential for Portfolio-wide Occupancy calculations.

- Normalizes disparate show sizes to create a single "Potential" number.

## File Usage

- `src/services/analytics/loader.ts`

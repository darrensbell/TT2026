# View: `view_historical_benchmarks`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description                        |
| :------------------ | :------ | :--------------------------------- |
| `event_name`        | text    | Source production                  |
| `genre`             | text    | AI-classified genre                |
| `scale`             | text    | Size classification                |
| `total_final_gross` | numeric | Final cumulative intake            |
| `pct_sold_t60`      | numeric | Progress at 60 days before opening |
| `pct_sold_t30`      | numeric | Progress at 30 days before opening |

## Business Logic

Powers the "Similar Shows" logic.

- Calculates where archived shows were at T-minus milestones.
- Enables the AI to say: "Other Musicals usually have 50% sold by now; you only have 30%."

## File Usage

- `src/services/analytics/benchmarks.ts` (Data retrieval)

# View: `view_cortex_tag_intelligence`

**Schema:** `dbce_sales`

## Definition

| Column              | Type    | Description                          |
| :------------------ | :------ | :----------------------------------- |
| `tag`               | text    | e.g., 'Blockbuster', 'January'       |
| `category`          | text    | 'SEASONALITY', 'SCALE', etc.         |
| `occurrence_count`  | bigint  | Verified lessons containing this tag |
| `avg_impact`        | numeric | Mean impact rating (-10 to +10)      |
| `cumulative_weight` | bigint  | Total impact force                   |

## Business Logic

The aggregate intelligence feed for corTEX.

- Translates descriptive "Lessons" into mathematical "Adjustments".
- If 'Blockbuster' shows consistently overperform, future blockbuster forecasts are lifted.

## File Usage

- `src/services/analytics/benchmarks.ts` (Retrieving learned patterns)

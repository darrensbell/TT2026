# Table: `cortex_patterns`

**Schema:** `dbce_sales`

## Definition

| Column             | Type      | Nullable | Default             | Description                      |
| :----------------- | :-------- | :------- | :------------------ | :------------------------------- |
| `id`               | uuid      | NO       | `gen_random_uuid()` | Primary Key                      |
| `scope`            | text      | NO       |                     | 'GLOBAL' or 'EVENT:Name'         |
| `pattern_code`     | text      | NO       |                     | ID (e.g., REV_07_ELASTICITY)     |
| `pattern_data`     | jsonb     | NO       |                     | Learned statistical coefficients |
| `sample_size`      | integer   | YES      | `0`                 | Rows analyzed for this pattern   |
| `confidence_score` | numeric   | YES      | `0`                 | 0.0 to 1.0 reliability score     |
| `last_updated`     | timestamp | YES      | `now()`             | Cache expiration tracking        |

## Business Logic

The long-term memory for the corTEX engine.

- Patterns learned from historical data are stored here to avoid re-calculating whole-database statistics on every page load.
- Fed back into the expert model to apply "Intelligence Adjustments" to forecasts.

## File Usage

- `src/ai/cortex/engine.ts` (Pattern persistence)

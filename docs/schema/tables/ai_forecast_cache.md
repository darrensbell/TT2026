# Table: `ai_forecast_cache`

**Schema:** `dbce_sales`

## Definition

| Column           | Type      | Nullable | Description                         |
| :--------------- | :-------- | :------- | :---------------------------------- |
| `event_name`     | text      | NO       | Composite Key Part 1                |
| `revenue_target` | numeric   | NO       | Composite Key Part 2                |
| `forecast_json`  | jsonb     | NO       | The full AI/Monte Carlo result blob |
| `created_at`     | timestamp | YES      | Timestamp for TTL expiration        |

## Business Logic

Stores the results of expensive forecasting operations.

- Forecasting involves Monte Carlo simulations (10k iterations) and LLM calls (Gemini).
- This cache prevents re-running these expensive operations on every page load.
- Cache is invalidated if the `revenue_target` changes or if explicitly refreshed.

## File Usage

This table is referenced in:

- `src/services/sales/getForecastingData.ts` (Get/Set/Delete cache)

# Table: `marketing_events`

**Schema:** `dbce_sales`

## Definition

| Column              | Type      | Nullable | Default             | Description                    |
| :------------------ | :-------- | :------- | :------------------ | :----------------------------- |
| `id`                | uuid      | NO       | `gen_random_uuid()` | Primary Key                    |
| `event_name`        | text      | YES      |                     | NULL for Global, else Local    |
| `event_date`        | date      | NO       |                     | Date of planned impact         |
| `event_type`        | text      | NO       |                     | 'PRESS', 'MEDIA', 'CAST', etc. |
| `description`       | text      | NO       |                     | Label for chart annotation     |
| `spend_amount`      | numeric   | YES      | `0`                 | Cost of campaign               |
| `impact_multiplier` | numeric   | YES      | `1.0`               | Expected lift (e.g., 1.2x)     |
| `created_at`        | timestamp | YES      | `now()`             | Creation date                  |

## Business Logic

Explicit signals for the forecasting engine.

- If a "TV Spot" is scheduled for Oct 1st, the algorithm automatically liftsOct 1st predictions by the `impact_multiplier`.

## File Usage

- `src/services/forecasting/rulesService.ts` (Management)

# Table: `vault_lessons`

**Schema:** `dbce_sales`

## Definition

| Column         | Type    | Nullable | Default             | Description                    |
| :------------- | :------ | :------- | :------------------ | :----------------------------- |
| `id`           | uuid    | NO       | `gen_random_uuid()` | Primary Key                    |
| `event_name`   | text    | YES      |                     | Foreign Key to Autopsy         |
| `category`     | text    | YES      |                     | 'PRICING', 'SEASONALITY', etc. |
| `insight`      | text    | YES      |                     | Actionable takeaway text       |
| `tags`         | ARRAY   | YES      |                     | Keywords for pattern matching  |
| `impact_score` | integer | YES      |                     | Est. impact on revenue (%)     |
| `is_verified`  | boolean | YES      | `false`             | If TRUE, trains the Cortex     |

## Business Logic

The "Wisdom" layer.

- Lessons verified by the user are aggregated into the `view_cortex_tag_intelligence` view.
- This creates a feedback loop: past failures improve future forecasts.

## File Usage

- `src/services/vault/autopsyService.ts` (Extraction)

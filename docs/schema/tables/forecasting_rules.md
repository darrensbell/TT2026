# Table: `forecasting_rules`

**Schema:** `dbce_sales`

## Definition

| Column          | Type      | Nullable | Default             | Description               |
| :-------------- | :-------- | :------- | :------------------ | :------------------------ |
| `id`            | uuid      | NO       | `gen_random_uuid()` | Primary Key               |
| `category`      | text      | NO       |                     | 'TIMING', 'DOW', etc.     |
| `rule_key`      | text      | NO       |                     | Code ID (e.g., 'PAY_DAY') |
| `rule_text`     | text      | NO       |                     | Narrative description     |
| `weight_impact` | numeric   | YES      | `1.0`               | Multiplier used in logic  |
| `is_active`     | boolean   | YES      | `true`              | Enable/Disable toggle     |
| `created_at`    | timestamp | YES      | `now()`             | Record timestamp          |
| `event_name`    | text      | YES      |                     | Scoping (NULL = Global)   |

## Business Logic

Allows producers to "tune" the algorithm without code changes.

- These rules modify the raw weights calculated by the Expert Model during forecast generation.

## File Usage

- `src/ai/forecasting/logic/expertRules.ts` (Execution)

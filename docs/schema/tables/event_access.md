# Table: `event_access`

**Schema:** `dbce_sales`

## Definition

| Column       | Type      | Nullable | Default             | Description               |
| :----------- | :-------- | :------- | :------------------ | :------------------------ |
| `id`         | uuid      | NO       | `gen_random_uuid()` | Primary Key               |
| `user_id`    | uuid      | YES      |                     | Foreign key to `profiles` |
| `event_name` | text      | NO       |                     | Production identifier     |
| `created_at` | timestamp | YES      | `now()`             | Assignment date           |

## Business Logic

Enforces strict show-level isolation. Non-admins can only see `sales` and `shows` data for productions assigned here.

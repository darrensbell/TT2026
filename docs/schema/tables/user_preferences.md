# Table: `user_preferences`

**Schema:** `dbce_sales`

## Definition

| Column           | Type      | Nullable | Default | Description                 |
| :--------------- | :-------- | :------- | :------ | :-------------------------- |
| `preference_key` | text      | NO       |         | e.g., 'dashboard_layout_v2' |
| `user_id`        | uuid      | YES      |         | Target user                 |
| `config`         | jsonb     | NO       |         | JSON layout state           |
| `updated_at`     | timestamp | YES      | `now()` | Last sync time              |

## Business Logic

Persists UI state like the order of drag-and-drop widgets on the Pulse Dashboard.

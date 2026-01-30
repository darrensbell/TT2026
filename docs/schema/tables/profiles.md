# Table: `profiles`

**Schema:** `dbce_sales`

## Definition

| Column         | Type      | Nullable | Default      | Description                   |
| :------------- | :-------- | :------- | :----------- | :---------------------------- |
| `id`           | uuid      | NO       |              | Linked to `auth.users`        |
| `username`     | text      | YES      |              | Handle                        |
| `role`         | text      | YES      | `'PRODUCER'` | 'ADMIN', 'PRODUCER', 'VIEWER' |
| `display_name` | text      | YES      |              | Full name                     |
| `created_at`   | timestamp | YES      | `now()`      | Onboarding date               |

## Business Logic

Extends identity metadata and anchors the RLS security model. Roles are checked to determine if a user can Delete or Archive a production.

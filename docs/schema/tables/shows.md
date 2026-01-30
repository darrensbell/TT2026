# Table: `shows`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type      | Nullable | Default             | Description                         |
| :--------------------- | :-------- | :------- | :------------------ | :---------------------------------- |
| `show_id`              | uuid      | NO       | `gen_random_uuid()` | Primary Key                         |
| `event_name`           | text      | NO       |                     | Links to `sales.event_name`         |
| `show_time`            | text      | NO       |                     | e.g., 'Matinee', 'Evening'          |
| `venue_name`           | text      | YES      |                     | Location identifier                 |
| `venue_total_capacity` | integer   | YES      |                     | Seats available per performance     |
| `ticket_qty_available` | integer   | YES      |                     | Live inventory count                |
| `revenue_target`       | numeric   | YES      | `0`                 | Budget target (£)                   |
| `ticket_target`        | integer   | YES      | `0`                 | Budget target (Qty)                 |
| `is_favorite`          | boolean   | YES      | `false`             | Dashboard pinning flag              |
| `is_archived`          | boolean   | YES      | `false`             | Vault filter flag                   |
| `last_archive_prompt`  | timestamp | YES      |                     | Snoonze tracking for auto-archiving |
| `on_sale_date`         | timestamp | YES      |                     | Start date for forecasting curves   |
| `production_cost`      | numeric   | YES      | `0`                 | "The Nut" (Breakeven point)         |

## Business Logic

The Configuration Registry.

- Defines the physical and financial constraints of a production.
- `on_sale_date` is critical for the AI to calculate the current position on the sales curve.

## File Usage

- `src/services/shows/manageShows.ts` (Registry configuration)

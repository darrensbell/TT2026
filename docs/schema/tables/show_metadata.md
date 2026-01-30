# Table: `show_metadata`

**Schema:** `dbce_sales`

## Definition

| Column                | Type      | Nullable | Default | Description                         |
| :-------------------- | :-------- | :------- | :------ | :---------------------------------- |
| `event_name`          | text      | NO       |         | Primary Key (Natural Key)           |
| `genre`               | text      | YES      |         | 'Musical', 'Play', 'Comedy', etc.   |
| `scale`               | text      | YES      |         | 'Blockbuster', 'Standard', 'Fringe' |
| `rating`              | integer   | YES      | `0`     | User-defined quality metric         |
| `created_at`          | timestamp | YES      | `now()` | Record creation time                |
| `manual_opening_date` | date      | YES      |         | Override for detected start date    |
| `manual_closing_date` | date      | YES      |         | Override for detected end date      |

## Business Logic

Enriches raw sales data with qualitative traits.

- The **Benchmarking Engine** uses Genre and Scale to find "Similar Shows" to determine if a show is ahead or behind pace.

## File Usage

- `src/services/analytics/benchmarks.ts` (Retrieval)
- `src/ai/forecasting/components/MetadataPanel.tsx` (Manual overrides)

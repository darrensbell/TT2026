# Table: `sales`

**Schema:** `dbce_sales`

## Definition

| Column                            | Type      | Nullable | Default | Description                             |
| :-------------------------------- | :-------- | :------- | :------ | :-------------------------------------- |
| `id`                              | bigint    | NO       |         | Internal Primary Key                    |
| `transaction_completed_date_time` | timestamp | YES      |         | Full transaction timestamp              |
| `event_name`                      | text      | YES      |         | Name of the production                  |
| `channel_name`                    | text      | YES      |         | Source (e.g., Web, Box Office)          |
| `price_band_name`                 | text      | YES      |         | Pricing tier (e.g., Premium, Band A)    |
| `performance_date_time`           | timestamp | YES      |         | Full performance timestamp              |
| `performance_start_time`          | time      | YES      |         | Clock time of performance               |
| `transaction_completed_at`        | timestamp | YES      |         | Secondary timestamp field               |
| `sold_tickets`                    | integer   | YES      |         | Quantity sold in transaction            |
| `comp_tickets`                    | integer   | YES      |         | Quantity of complimentary tickets       |
| `sold_gross_value`                | numeric   | YES      |         | Total value of this transaction         |
| `sales_id`                        | text      | NO       |         | Deterministic hash ID for deduplication |
| `transaction_date`                | date      | YES      |         | Date the ticket was sold                |
| `performance_date`                | date      | YES      |         | Date of the performance                 |
| `show_time`                       | text      | YES      |         | Time bucket (Matinee, Evening)          |
| `atp`                             | numeric   | YES      |         | Average ticket price for this row       |
| `transaction_dow`                 | text      | YES      |         | Day of week of transaction              |
| `record_created_at`               | timestamp | NO       | `now()` | System ingestion timestamp              |

## Business Logic

The atomic unit of truth. This table stores millions of rows and is designed for append-only ingestion.

- `sales_id` prevents duplicate imports by hashing Row Content.
- `atp` is pre-calculated to simplify yield analysis.

## File Usage

- `src/services/ingestion/helpers/database.ts` (Batch Ingestion)
- `src/services/salesService.ts` (Raw data retrieval)

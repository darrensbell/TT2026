# Table: `import_logs`

**Schema:** `dbce_sales`

## Definition

| Column            | Type      | Nullable | Default     | Description               |
| :---------------- | :-------- | :------- | :---------- | :------------------------ |
| `id`              | bigint    | NO       |             | Primary Key               |
| `file_name`       | text      | NO       |             | Source filename           |
| `row_count`       | integer   | NO       |             | Records processed         |
| `status`          | text      | YES      | `'SUCCESS'` | Outcome of ingestion      |
| `imported_at`     | timestamp | YES      | `now()`     | Processing timestamp      |
| `raw_content`     | text      | YES      |             | Header sample/raw snippet |
| `file_size_bytes` | bigint    | YES      |             | Technical metadata        |
| `source_venue`    | text      | YES      |             | Detected venue identifier |

## Business Logic

The system's heartbeat monitor. Used to calculate "Data Freshness" in the UI and provide an audit trail for file processing.

## File Usage

- `src/services/ingestion/helpers/database.ts` (Logging)

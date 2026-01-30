# Table: `import_templates`

**Schema:** `dbce_sales`

## Definition

| Column               | Type      | Nullable | Default             | Description                                      |
| :------------------- | :-------- | :------- | :------------------ | :----------------------------------------------- |
| `id`                 | uuid      | NO       | `gen_random_uuid()` | Primary Key                                      |
| `venue_name`         | text      | NO       |                     | Display name of the venue (e.g., 'LW Theatres')  |
| `header_fingerprint` | text      | NO       |                     | SHA-256 hash of the CSV header string            |
| `column_mapping`     | jsonb     | NO       |                     | Mapping of CSV headers to system required fields |
| `created_at`         | timestamp | YES      | `now()`             | Record creation time                             |

## Business Logic

The `import_templates` table powers the **Zero-Config Ingestion** engine.

- When a user uploads a CSV, the system hashes the headers to create a `header_fingerprint`.
- If a match is found in this table, the UI skips the manual mapping step and proceeds to preview.
- Supports the "Core Protocol" security layer by identifying protected mappings.

## File Usage

This table is referenced in:

- `src/services/ingestion/helpers/templateService.ts` (Lookup and Save)
- `src/components/Modals/IngestionModal.tsx` (Bypassing mapping for known venues)

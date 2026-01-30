# View: `view_vault_kpis`

**Schema:** `dbce_sales`

## Definition

| Column             | Type    | Description                           |
| :----------------- | :------ | :------------------------------------ |
| `archived_count`   | bigint  | Production count in vault             |
| `lifetime_gross`   | numeric | Cumulative £ intake across all time   |
| `lifetime_tickets` | bigint  | Cumulative Qty intake across all time |
| `lifetime_atp`     | numeric | Overall portfolio yield               |

## Business Logic

Aggregated "Hall of Fame" metrics for archived shows only.

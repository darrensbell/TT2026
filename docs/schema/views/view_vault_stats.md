# View: `view_vault_stats`

**Schema:** `dbce_sales`

## Definition

| Column          | Type    | Description                           |
| :-------------- | :------ | :------------------------------------ |
| `month_name`    | text    | 'January', etc.                       |
| `month_num`     | numeric | 1-12                                  |
| `day_name`      | text    | 'Monday', etc.                        |
| `day_num`       | numeric | 0-6                                   |
| `total_revenue` | numeric | Aggregated revenue                    |
| `total_tickets` | bigint  | Aggregated volume                     |
| `active_shows`  | bigint  | Number of shows active in this period |

## Business Logic

Historical analysis of seasonality and day-of-week trends across the _entire_ archive.

- Used to populate the "Seasonality Heatmap" and "DNA" charts in the Vault.
- Helps producers answer: "Is February historically a bad month for us?"

## File Usage

This view is referenced in:

- `src/services/vault/vaultService.ts`

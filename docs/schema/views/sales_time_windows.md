# Views: Sales Time Windows

**Schema:** `dbce_sales`

## Views

- `sales_yesterday`
- `sales_2_days_ago`
- `sales_3_days_ago`
- `sales_7_days_ago`
- `sales_14_days_ago`
- `sales_21_days_ago`
- `sales_28_days_ago`
- `last_7_days_sales`

## Definition

All window views share the same schema:

| Column             | Type    | Description     |
| :----------------- | :------ | :-------------- |
| `id`               | bigint  | Internal ID     |
| `transaction_date` | date    | The day of sale |
| `sold_tickets`     | integer | Volume          |
| `sold_gross_value` | numeric | Value           |
| `event_name`       | text    | Production      |

## Business Logic

Performance optimization. These views allow the Dashboard to fetch "This day last week" without calculating complex date ranges in the application layer.

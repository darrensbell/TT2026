# View: `view_event_closing_dates`

**Schema:** `dbce_sales`

## Definition

| Column                  | Type | Description                    |
| :---------------------- | :--- | :----------------------------- |
| `event_name`            | text | Production                     |
| `last_performance_date` | date | Max date found in sales record |

## Business Logic

Automation trigger. If today > `last_performance_date`, the system prompts the user to archive the show.

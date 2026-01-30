# View: `view_event_forecast_context`

**Schema:** `dbce_sales`

## Definition

| Column                   | Type   | Description                |
| :----------------------- | :----- | :------------------------- |
| `event_name`             | text   | Production                 |
| `on_sale_date`           | date   | Start of sales curve       |
| `first_performance_date` | date   | Start of performance curve |
| `last_performance_date`  | date   | End of lifecycle           |
| `number_of_performances` | bigint | Density of run             |
| `total_event_capacity`   | bigint | Ceiling of run             |

## Business Logic

The "Skeleton" for the Predictive Modeler. Provides every coordinate needed to draw a forecast line in a single row.

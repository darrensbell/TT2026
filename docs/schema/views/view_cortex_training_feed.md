# View: `view_cortex_training_feed`

**Schema:** `dbce_sales`

## Definition

| Column                 | Type    | Description                                 |
| :--------------------- | :------ | :------------------------------------------ |
| `sales_id`             | text    | Unique transaction identifier               |
| `event_name`           | text    | Production name                             |
| `transaction_date`     | date    | The day of purchase                         |
| `transaction_dow`      | text    | Day of week (e.g., 'MONDAY')                |
| `sold_gross_value`     | numeric | Revenue generated                           |
| `sold_tickets`         | integer | Volume sold                                 |
| `atp`                  | numeric | Calculated Yield (Average Ticket Price)     |
| `show_time`            | text    | Slot (Matinee/Evening)                      |
| `channel_name`         | text    | Sales source                                |
| `price_band_name`      | text    | Pricing tier                                |
| `lead_time_days`       | integer | Days between purchase and performance       |
| `genre`                | text    | Metadata: Show genre (from `show_metadata`) |
| `scale`                | text    | Metadata: Show scale (from `show_metadata`) |
| `venue_total_capacity` | integer | Physical constraint (from `shows`)          |

## Business Logic

The **Data Feed for corTEX AI**.

- Joins `sales` with `show_metadata` and `shows` to create a single flattened row per transaction.
- Standardizes all features needed for statistical correlation (Temporal, Yield, and Segment data).
- Used by the `CortexEngine` to learn global and event-specific patterns without requiring complex client-side joins.

## File Usage

This view is referenced in:

- `src/ai/cortex/engine.ts` (Primary data source for the `runLearningCycle` method)

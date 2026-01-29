# Database Schema Documentation

**Schema:** `dbce_sales`

This document details the complete schema structure, including all **13 Tables** and **30 Views**.

---

## 1. Tables

### `ai_forecast_cache`

| Column           | Type                     | Nullable | Default |
| :--------------- | :----------------------- | :------- | :------ |
| `event_name`     | text                     | NO       | `null`  |
| `revenue_target` | numeric                  | NO       | `null`  |
| `forecast_json`  | jsonb                    | NO       | `null`  |
| `created_at`     | timestamp with time zone | YES      | `now()` |

### `cortex_patterns`

| Column             | Type                     | Nullable | Default             |
| :----------------- | :----------------------- | :------- | :------------------ |
| `id`               | uuid                     | NO       | `gen_random_uuid()` |
| `scope`            | text                     | NO       | `null`              |
| `pattern_code`     | text                     | NO       | `null`              |
| `pattern_data`     | jsonb                    | NO       | `null`              |
| `sample_size`      | integer                  | YES      | `0`                 |
| `confidence_score` | numeric                  | YES      | `0`                 |
| `last_updated`     | timestamp with time zone | YES      | `now()`             |

### `event_access`

| Column       | Type                     | Nullable | Default             |
| :----------- | :----------------------- | :------- | :------------------ |
| `id`         | uuid                     | NO       | `gen_random_uuid()` |
| `user_id`    | uuid                     | YES      | `null`              |
| `event_name` | text                     | NO       | `null`              |
| `created_at` | timestamp with time zone | YES      | `now()`             |

### `forecasting_rules`

| Column          | Type                     | Nullable | Default                        |
| :-------------- | :----------------------- | :------- | :----------------------------- |
| `id`            | uuid                     | NO       | `gen_random_uuid()`            |
| `category`      | text                     | NO       | `null`                         |
| `rule_key`      | text                     | NO       | `null`                         |
| `rule_text`     | text                     | NO       | `null`                         |
| `weight_impact` | numeric                  | YES      | `1.0`                          |
| `is_active`     | boolean                  | YES      | `true`                         |
| `created_at`    | timestamp with time zone | YES      | `timezone('utc'::text, now())` |
| `event_name`    | text                     | YES      | `null`                         |

### `import_logs`

| Column            | Type                     | Nullable | Default                        |
| :---------------- | :----------------------- | :------- | :----------------------------- |
| `id`              | bigint                   | NO       | `null`                         |
| `file_name`       | text                     | NO       | `null`                         |
| `row_count`       | integer                  | NO       | `null`                         |
| `status`          | text                     | YES      | `'SUCCESS'::text`              |
| `imported_at`     | timestamp with time zone | YES      | `timezone('utc'::text, now())` |
| `raw_content`     | text                     | YES      | `null`                         |
| `file_size_bytes` | bigint                   | YES      | `null`                         |

### `marketing_events`

| Column              | Type                     | Nullable | Default                        |
| :------------------ | :----------------------- | :------- | :----------------------------- |
| `id`                | uuid                     | NO       | `gen_random_uuid()`            |
| `event_name`        | text                     | YES      | `null`                         |
| `event_date`        | date                     | NO       | `null`                         |
| `event_type`        | text                     | NO       | `null`                         |
| `description`       | text                     | NO       | `null`                         |
| `spend_amount`      | numeric                  | YES      | `0`                            |
| `impact_multiplier` | numeric                  | YES      | `1.0`                          |
| `created_at`        | timestamp with time zone | YES      | `timezone('utc'::text, now())` |

### `profiles`

| Column         | Type                     | Nullable | Default            |
| :------------- | :----------------------- | :------- | :----------------- |
| `id`           | uuid                     | NO       | `null`             |
| `username`     | text                     | YES      | `null`             |
| `role`         | text                     | YES      | `'PRODUCER'::text` |
| `display_name` | text                     | YES      | `null`             |
| `created_at`   | timestamp with time zone | YES      | `now()`            |

### `sales`

| Column                            | Type                     | Nullable | Default                        |
| :-------------------------------- | :----------------------- | :------- | :----------------------------- |
| `id`                              | bigint                   | NO       | `null`                         |
| `transaction_completed_date_time` | timestamp with time zone | YES      | `null`                         |
| `event_name`                      | text                     | YES      | `null`                         |
| `channel_name`                    | text                     | YES      | `null`                         |
| `price_band_name`                 | text                     | YES      | `null`                         |
| `performance_date_time`           | timestamp with time zone | YES      | `null`                         |
| `performance_start_time`          | time without time zone   | YES      | `null`                         |
| `transaction_completed_at`        | timestamp with time zone | YES      | `null`                         |
| `sold_tickets`                    | integer                  | YES      | `null`                         |
| `comp_tickets`                    | integer                  | YES      | `null`                         |
| `sold_gross_value`                | numeric                  | YES      | `null`                         |
| `sales_id`                        | text                     | NO       | `null`                         |
| `transaction_date`                | date                     | YES      | `null`                         |
| `performance_date`                | date                     | YES      | `null`                         |
| `show_time`                       | text                     | YES      | `null`                         |
| `atp`                             | numeric                  | YES      | `null`                         |
| `transaction_dow`                 | text                     | YES      | `null`                         |
| `record_created_at`               | timestamp with time zone | NO       | `timezone('utc'::text, now())` |

### `show_metadata`

| Column                | Type                     | Nullable | Default |
| :-------------------- | :----------------------- | :------- | :------ |
| `event_name`          | text                     | NO       | `null`  |
| `genre`               | text                     | YES      | `null`  |
| `scale`               | text                     | YES      | `null`  |
| `rating`              | integer                  | YES      | `0`     |
| `created_at`          | timestamp with time zone | YES      | `now()` |
| `manual_opening_date` | date                     | YES      | `null`  |
| `manual_closing_date` | date                     | YES      | `null`  |

### `shows`

| Column                 | Type                     | Nullable | Default             |
| :--------------------- | :----------------------- | :------- | :------------------ |
| `show_id`              | uuid                     | NO       | `gen_random_uuid()` |
| `event_name`           | text                     | NO       | `null`              |
| `show_time`            | text                     | NO       | `null`              |
| `venue_name`           | text                     | YES      | `null`              |
| `venue_total_capacity` | integer                  | YES      | `null`              |
| `ticket_qty_available` | integer                  | YES      | `null`              |
| `revenue_target`       | numeric                  | YES      | `0`                 |
| `ticket_target`        | integer                  | YES      | `0`                 |
| `is_favorite`          | boolean                  | YES      | `false`             |
| `is_archived`          | boolean                  | YES      | `false`             |
| `last_archive_prompt`  | timestamp with time zone | YES      | `null`              |
| `on_sale_date`         | timestamp with time zone | YES      | `null`              |
| `production_cost`      | numeric                  | YES      | `0`                 |

### `user_preferences`

| Column           | Type                     | Nullable | Default |
| :--------------- | :----------------------- | :------- | :------ |
| `preference_key` | text                     | NO       | `null`  |
| `user_id`        | uuid                     | YES      | `null`  |
| `config`         | jsonb                    | NO       | `null`  |
| `updated_at`     | timestamp with time zone | YES      | `now()` |

### `vault_autopsies`

| Column              | Type                     | Nullable | Default |
| :------------------ | :----------------------- | :------- | :------ |
| `event_name`        | text                     | NO       | `null`  |
| `grade`             | text                     | YES      | `null`  |
| `score`             | integer                  | YES      | `null`  |
| `summary`           | text                     | YES      | `null`  |
| `revenue_captured`  | numeric                  | YES      | `null`  |
| `potential_revenue` | numeric                  | YES      | `null`  |
| `created_at`        | timestamp with time zone | YES      | `now()` |

### `vault_lessons`

| Column         | Type    | Nullable | Default             |
| :------------- | :------ | :------- | :------------------ |
| `id`           | uuid    | NO       | `gen_random_uuid()` |
| `event_name`   | text    | YES      | `null`              |
| `category`     | text    | YES      | `null`              |
| `insight`      | text    | YES      | `null`              |
| `tags`         | ARRAY   | YES      | `null`              |
| `impact_score` | integer | YES      | `null`              |
| `is_verified`  | boolean | YES      | `false`             |

---

## 2. Views

### `event_summary`

| Column                 | Type    | Nullable |
| :--------------------- | :------ | :------- |
| `event_name`           | text    | YES      |
| `total_tickets_sold`   | bigint  | YES      |
| `total_comp_tickets`   | bigint  | YES      |
| `total_gross_value`    | numeric | YES      |
| `average_ticket_price` | numeric | YES      |

### `event_summary_by_showtime`

| Column                 | Type    | Nullable |
| :--------------------- | :------ | :------- |
| `event_name`           | text    | YES      |
| `show_time`            | text    | YES      |
| `total_tickets_sold`   | bigint  | YES      |
| `total_comp_tickets`   | bigint  | YES      |
| `total_gross_value`    | numeric | YES      |
| `average_ticket_price` | numeric | YES      |

### `last_7_days_sales`

| Column                            | Type                     | Nullable |
| :-------------------------------- | :----------------------- | :------- |
| `id`                              | bigint                   | YES      |
| `transaction_completed_date_time` | timestamp with time zone | YES      |
| `event_name`                      | text                     | YES      |
| `channel_name`                    | text                     | YES      |
| `price_band_name`                 | text                     | YES      |
| `performance_date_time`           | timestamp with time zone | YES      |
| `performance_start_time`          | time without time zone   | YES      |
| `transaction_completed_at`        | timestamp with time zone | YES      |
| `sold_tickets`                    | integer                  | YES      |
| `comp_tickets`                    | integer                  | YES      |
| `sold_gross_value`                | numeric                  | YES      |
| `sales_id`                        | text                     | YES      |
| `transaction_date`                | date                     | YES      |
| `performance_date`                | date                     | YES      |
| `show_time`                       | text                     | YES      |
| `atp`                             | numeric                  | YES      |
| `transaction_dow`                 | text                     | YES      |
| `record_created_at`               | timestamp with time zone | YES      |

### `sales_14_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_21_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_28_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_2_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_3_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_7_days_ago`

_(Same schema as `last_7_days_sales`)_

### `sales_yesterday`

_(Same schema as `last_7_days_sales`)_

### `subtotal_by_date_event`

| Column                 | Type    | Nullable |
| :--------------------- | :------ | :------- |
| `transaction_date`     | date    | YES      |
| `event_name`           | text    | YES      |
| `total_tickets_sold`   | bigint  | YES      |
| `total_comp_tickets`   | bigint  | YES      |
| `total_gross_value`    | numeric | YES      |
| `average_ticket_price` | numeric | YES      |

### `subtotal_by_event_date_showtime`

| Column                 | Type    | Nullable |
| :--------------------- | :------ | :------- |
| `event_name`           | text    | YES      |
| `transaction_date`     | date    | YES      |
| `show_time`            | text    | YES      |
| `total_tickets_sold`   | bigint  | YES      |
| `total_comp_tickets`   | bigint  | YES      |
| `total_gross_value`    | numeric | YES      |
| `average_ticket_price` | numeric | YES      |

### `subtotal_by_event_date_time`

| Column                   | Type                   | Nullable |
| :----------------------- | :--------------------- | :------- |
| `event_name`             | text                   | YES      |
| `transaction_date`       | date                   | YES      |
| `performance_start_time` | time without time zone | YES      |
| `total_tickets_sold`     | bigint                 | YES      |
| `total_comp_tickets`     | bigint                 | YES      |
| `total_gross_value`      | numeric                | YES      |
| `average_ticket_price`   | numeric                | YES      |

### `view_basket_size_stats`

| Column         | Type   | Nullable |
| :------------- | :----- | :------- |
| `size_bucket`  | text   | YES      |
| `basket_count` | bigint | YES      |

### `view_channel_summary`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `channel_name`      | text    | YES      |
| `transaction_count` | bigint  | YES      |
| `total_tickets`     | bigint  | YES      |
| `total_revenue`     | numeric | YES      |

### `view_cortex_tag_intelligence`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `tag`               | text    | YES      |
| `category`          | text    | YES      |
| `occurrence_count`  | bigint  | YES      |
| `avg_impact`        | numeric | YES      |
| `cumulative_weight` | bigint  | YES      |

### `view_cortex_training_feed`

| Column                 | Type    | Nullable |
| :--------------------- | :------ | :------- |
| `sales_id`             | text    | YES      |
| `event_name`           | text    | YES      |
| `transaction_date`     | date    | YES      |
| `transaction_dow`      | text    | YES      |
| `sold_gross_value`     | numeric | YES      |
| `sold_tickets`         | integer | YES      |
| `atp`                  | numeric | YES      |
| `show_time`            | text    | YES      |
| `channel_name`         | text    | YES      |
| `price_band_name`      | text    | YES      |
| `lead_time_days`       | integer | YES      |
| `genre`                | text    | YES      |
| `scale`                | text    | YES      |
| `venue_total_capacity` | integer | YES      |

### `view_daily_sales_stats`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `transaction_date`  | date    | YES      |
| `transaction_count` | bigint  | YES      |
| `daily_tickets`     | bigint  | YES      |
| `daily_revenue`     | numeric | YES      |

### `view_day_of_week_stats`

| Column          | Type    | Nullable |
| :-------------- | :------ | :------- |
| `day_index`     | numeric | YES      |
| `day_name`      | text    | YES      |
| `total_revenue` | numeric | YES      |
| `total_tickets` | bigint  | YES      |

### `view_event_capacity_stats`

| Column                 | Type   | Nullable |
| :--------------------- | :----- | :------- |
| `event_name`           | text   | YES      |
| `total_event_capacity` | bigint | YES      |
| `total_performances`   | bigint | YES      |

### `view_event_closing_dates`

| Column                  | Type | Nullable |
| :---------------------- | :--- | :------- |
| `event_name`            | text | YES      |
| `last_performance_date` | date | YES      |

### `view_event_forecast_context`

| Column                   | Type   | Nullable |
| :----------------------- | :----- | :------- |
| `event_name`             | text   | YES      |
| `on_sale_date`           | date   | YES      |
| `first_performance_date` | date   | YES      |
| `last_performance_date`  | date   | YES      |
| `number_of_performances` | bigint | YES      |
| `total_event_capacity`   | bigint | YES      |

### `view_historical_benchmarks`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `event_name`        | text    | YES      |
| `genre`             | text    | YES      |
| `scale`             | text    | YES      |
| `total_final_gross` | numeric | YES      |
| `pct_sold_t60`      | numeric | YES      |
| `pct_sold_t30`      | numeric | YES      |

### `view_hourly_sales`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `hour_of_day`       | numeric | YES      |
| `transaction_count` | bigint  | YES      |
| `total_tickets`     | bigint  | YES      |
| `total_revenue`     | numeric | YES      |

### `view_lead_time_stats`

| Column            | Type    | Nullable |
| :---------------- | :------ | :------- |
| `days_in_advance` | integer | YES      |
| `ticket_count`    | bigint  | YES      |
| `total_revenue`   | numeric | YES      |

### `view_lifecycle_performance`

| Column            | Type    | Nullable |
| :---------------- | :------ | :------- |
| `event_name`      | text    | YES      |
| `lifecycle_phase` | text    | YES      |
| `total_revenue`   | numeric | YES      |
| `total_tickets`   | bigint  | YES      |

### `view_price_band_summary`

| Column              | Type    | Nullable |
| :------------------ | :------ | :------- |
| `price_band_name`   | text    | YES      |
| `transaction_count` | bigint  | YES      |
| `total_tickets`     | bigint  | YES      |
| `total_revenue`     | numeric | YES      |

### `view_show_time_stats`

| Column          | Type    | Nullable |
| :-------------- | :------ | :------- |
| `show_time`     | text    | YES      |
| `total_revenue` | numeric | YES      |
| `total_tickets` | bigint  | YES      |

### `view_vault_kpis`

| Column             | Type    | Nullable |
| :----------------- | :------ | :------- |
| `archived_count`   | bigint  | YES      |
| `lifetime_gross`   | numeric | YES      |
| `lifetime_tickets` | bigint  | YES      |
| `lifetime_atp`     | numeric | YES      |

### `view_vault_stats`

| Column          | Type    | Nullable |
| :-------------- | :------ | :------- |
| `month_name`    | text    | YES      |
| `month_num`     | numeric | YES      |
| `day_name`      | text    | YES      |
| `day_num`       | numeric | YES      |
| `total_revenue` | numeric | YES      |
| `total_tickets` | bigint  | YES      |
| `active_shows`  | bigint  | YES      |

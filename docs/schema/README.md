# Database Schema: `dbce_sales`

This directory is the single source of truth for the TheatreTRACK database structure.

## Core Tables

| Table                                              | Purpose                                   |
| :------------------------------------------------- | :---------------------------------------- |
| [sales](./tables/sales.md)                         | Atomic transaction ledger.                |
| [shows](./tables/shows.md)                         | Production and venue configuration.       |
| [show_metadata](./tables/show_metadata.md)         | AI context and manual overrides.          |
| [import_templates](./tables/import_templates.md)   | Mapping signatures for venue CSVs.        |
| [import_logs](./tables/import_logs.md)             | Ingestion audit trail.                    |
| [marketing_events](./tables/marketing_events.md)   | External factors for forecasting.         |
| [forecasting_rules](./tables/forecasting_rules.md) | Algorithmic weight overrides.             |
| [ai_forecast_cache](./tables/ai_forecast_cache.md) | Performance cache for simulation results. |
| [cortex_patterns](./tables/cortex_patterns.md)     | Learned statistical correlations.         |
| [vault_autopsies](./tables/vault_autopsies.md)     | Post-mortem reports.                      |
| [vault_lessons](./tables/vault_lessons.md)         | Actionable historical insights.           |
| [profiles](./tables/profiles.md)                   | User roles and identity.                  |
| [event_access](./tables/event_access.md)           | Fine-grained permissions.                 |
| [user_preferences](./tables/user_preferences.md)   | Layout and UI state.                      |

## Intelligence & Aggregate Views

| View                                                                  | Purpose                                |
| :-------------------------------------------------------------------- | :------------------------------------- |
| [view_cortex_training_feed](./views/view_cortex_training_feed.md)     | Flattened dataset for AI learning.     |
| [view_historical_benchmarks](./views/view_historical_benchmarks.md)   | Sales curve milestone comparisons.     |
| [view_lifecycle_performance](./views/view_lifecycle_performance.md)   | Revenue by chronological phase.        |
| [view_daily_sales_stats](./views/view_daily_sales_stats.md)           | Global portfolio velocity.             |
| [subtotal_by_date_event](./views/subtotal_by_date_event.md)           | Daily time-series for charts.          |
| [view_event_forecast_context](./views/view_event_forecast_context.md) | Master skeleton for forecasting logic. |
| [view_vault_stats](./views/view_vault_stats.md)                       | Historical seasonality patterns.       |

## Utility Views

- [Time Windows](./views/sales_time_windows.md) (Yesterday, Last 7 Days, etc.)
- [Inventory Stats](./views/view_event_capacity_stats.md) (Occupancy and Capacity)
- [Demographic Proxies](./views/view_basket_size_stats.md) (Social composition)

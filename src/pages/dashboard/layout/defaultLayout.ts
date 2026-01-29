import { WidgetConfig } from '../../../types/schema';

export const DEFAULT_LAYOUT: WidgetConfig[] = [
  { id: 'card_portfolio_revenue', visible: true },
  { id: 'card_portfolio_tickets', visible: true },
  { id: 'chart_sales_trend', visible: true },
  { id: 'gauge_velocity', visible: true },
  { id: 'chart_yield_scatter', visible: true },
  { id: 'chart_hourly', visible: false },
  { id: 'chart_day_of_week', visible: false },
  { id: 'chart_lead_time', visible: false },
  { id: 'table_transactions', visible: false },
  { id: 'table_recent_performance', visible: false }
];
/**
 * CORE SCHEMA TYPES - Unified Single Source of Truth
 * Derived from dbce_sales schema documentation.
 */

export interface EventSummary {
  event_name: string;
  total_tickets_sold: number;
  total_comp_tickets: number;
  total_gross_value: number;
  average_ticket_price: number;
}

export interface Last7DaysSales {
  id: number;
  transaction_date: string;
  sold_tickets: number;
  sold_gross_value: number;
  event_name: string;
  show_time: string;
  transaction_completed_date_time?: string;
}

export interface SubtotalByDateEvent {
  transaction_date: string;
  event_name: string;
  total_gross_value: number;
  total_tickets_sold: number;
}

export interface ShowDefinition {
  show_id: string;
  event_name: string;
  show_time: string;
  venue_name: string;
  venue_total_capacity: number;
  ticket_qty_available: number;
  revenue_target?: number;
  ticket_target?: number;
  production_cost?: number;
  is_favorite?: boolean;
  is_archived?: boolean;
  on_sale_date?: string;
  last_performance_date?: string;
}

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

export interface SalesVelocityMetric {
  todaySold: number;
  avgDailySold: number;
  velocityPercent: number;
}

export interface YieldScatterPoint {
  event_name: string;
  occupancy: number;
  atp: number;
  revenue: number;
}

export interface HourlySalesMetric {
  hour: number;
  tickets: number;
  revenue: number;
}

export interface BookingLeadTime {
  bucket: string;
  tickets: number;
  order: number;
}

export type DashboardTimeRange = '1d' | '7d' | '30d' | '90d' | '1y' | 'all';

export interface ViewDailySalesStats {
  transaction_date: string;
  daily_tickets: number;
  daily_revenue: number;
}

export interface DashboardData {
  summary: EventSummary[];
  recentSales: Last7DaysSales[];
  trends: SubtotalByDateEvent[];
  shows: ShowDefinition[];
  allEventNames: string[];
  velocity: SalesVelocityMetric;
  salesVelocity: SalesVelocityMetric;
  yieldScatter: YieldScatterPoint[];
  hourlySales: HourlySalesMetric[];
  leadTimes: BookingLeadTime[];
  dailyStats: ViewDailySalesStats[];
  metrics: {
    revenueChange: number;
    ticketsChange: number;
    globalOccupancy: number;
    occupancySold: number;
    occupancyCapacity: number;
  };
}

export interface WidgetConfig {
  id: string;
  visible: boolean;
}

export enum FetchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
export interface EventSummary {
  event_name: string | null;
  total_tickets_sold: number | null;
  total_comp_tickets: number | null;
  total_gross_value: number | null;
  average_ticket_price: number | null;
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
  last_archive_prompt?: string;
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

export interface ViewDailySalesStats {
  transaction_date: string;
  daily_tickets: number;
  daily_revenue: number;
}

export type DashboardTimeRange = '1d' | '7d' | '30d' | '90d' | '1y' | 'all';

export enum FetchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

// Fixed: Added missing members to resolve import errors
export interface ChannelData {
  name: string;
  value: number;
}

export interface PriceBandMetric {
  name: string;
  revenue: number;
  tickets: number;
}

export interface ShowPerformanceStats {
  show_time: string;
  total_sold: number;
  performance_count: number;
  total_capacity_over_run: number;
  occupancy_percent: number;
  average_sold_per_show: number;
}

export interface CumulativeMetric {
  date: string;
  dailyRevenue: number;
  cumulativeRevenue: number;
}

export interface BasketSizeMetric {
  size: string;
  count: number;
}

export interface ParetoMetric {
  eventName: string;
  cumulativeRevenuePercent: number;
  cumulativeEventsPercent: number;
}

export interface WeeklyPacingMetric {
  dayIndex: number;
  dayName: string;
  currentWeekCumulative: number | null;
  previousWeekCumulative: number | null;
  twoWeeksAgoCumulative: number | null;
}

export interface LostRevenueMetric {
  eventName: string;
  unrealizedRevenue: number;
  occupancy: number;
  capacity: number;
  sold: number;
}

export interface PriceBandEfficiencyPoint {
  name: string;
  volume: number;
  yield: number;
  revenue: number;
}

export interface PerformanceTimeDelta {
  time: string;
  revenue: number;
  atp: number;
  tickets: number;
}

export interface CalendarHeatmapPoint {
  date: string;
  value: number;
  count: number;
}

export interface ZeroSalesShow {
  eventName: string;
  venueName: string;
  lastSaleDate?: string;
  daysSinceSale?: number;
}

export interface DataFreshness {
  lastImport: string | null;
  lastTransactionDate: string | null;
  minutesAgo: number;
  isStale: boolean;
}

export interface WidgetConfig {
  id: string;
  visible: boolean;
}

export interface AiForecastCacheEntry {
  event_name: string;
  revenue_target: number;
  forecast_json: {
    forecasts: any[];
    reasoning: string;
  };
  created_at: string;
}

export interface HistoricalBenchmark {
  event_name: string;
  genre: string | null;
  scale: string | null;
  pct_sold_t60: number;
  pct_sold_t30: number;
}

// Optimized View Interfaces
export interface ViewPriceBandSummary {
  price_band_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewChannelSummary {
  channel_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewHourlySales {
  hour_of_day: number;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewLeadTimeStats {
  days_in_advance: number;
  ticket_count: number;
}

export interface ViewBasketSizeStats {
  size_bucket: string;
  basket_count: number;
}

export interface ViewDayOfWeekStats {
  day_index: number;
  day_name: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewShowTimeStats {
  show_time: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewEventCapacityStats {
  event_name: string;
  total_event_capacity: number;
  total_performances: number;
}

export interface ViewLifecyclePerformance {
  event_name: string;
  lifecycle_phase: string;
  total_revenue: number;
  total_tickets: number;
}

export interface DashboardData {
  summary: EventSummary[];
  recentSales: Last7DaysSales[];
  trends: SubtotalByDateEvent[];
  shows: ShowDefinition[];
  allEventNames: string[];
  salesVelocity: SalesVelocityMetric;
  velocity: SalesVelocityMetric;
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
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
  basketSizes: BasketSizeMetric[];
  weeklyPacing: WeeklyPacingMetric[];
  pareto: ParetoMetric[];
  lostRevenue: LostRevenueMetric[];
  priceBandEfficiency: PriceBandEfficiencyPoint[];
  timeDeltas: PerformanceTimeDelta[];
  calendarHeatmap: CalendarHeatmapPoint[];
  zeroSalesShows: ZeroSalesShow[];
  dataFreshness: DataFreshness;
  ghostShowsCount: number;
}

export interface EventDetailData {
  summary: EventSummary;
  salesHistory: SubtotalByDateEvent[];
  recentTransactions: Last7DaysSales[];
  shows: ShowDefinition[];
  stats: ShowPerformanceStats[];
  cumulative: CumulativeMetric[];
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
  weeklyPacing: WeeklyPacingMetric[];
  cumulativeStacked: { data: any[]; bands: string[] };
  // FIX: Added missing firstPerformanceDate property to match usage in PDF generators and Event view.
  firstPerformanceDate: string | null;
}

export interface ImportLog {
  id: number;
  file_name: string;
  row_count: number;
  status: string;
  imported_at: string;
}

export interface ShowMetadata {
  event_name: string;
  genre: 'Musical' | 'Play' | 'Comedy' | 'Concert' | 'Family' | 'Other';
  scale: 'Blockbuster' | 'Standard' | 'Fringe';
  rating: number;
  manual_opening_date?: string | null;
  manual_closing_date?: string | null;
}
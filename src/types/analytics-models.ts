import { 
  EventSummary, 
  Last7DaysSales, 
  SubtotalByDateEvent, 
  ShowDefinition,
  ViewDailySalesStats
} from './data-models';

export interface ShowPerformanceStats {
  show_time: string;
  total_sold: number;
  performance_count: number;
  total_capacity_over_run: number;
  occupancy_percent: number;
  average_sold_per_show: number;
}

export interface ChannelData {
  name: string;
  value: number;
}

export interface PriceBandMetric {
  name: string;
  revenue: number;
  tickets: number;
}

export interface BookingLeadTime {
  bucket: string;
  tickets: number;
  order: number;
}

export interface HourlySalesMetric {
  hour: number;
  tickets: number;
  revenue: number;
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

export interface YieldScatterPoint {
  event_name: string;
  occupancy: number;
  atp: number;
  revenue: number;
}

export interface WeeklyPacingMetric {
  dayIndex: number;
  dayName: string;
  currentWeekCumulative: number | null;
  previousWeekCumulative: number | null;
  twoWeeksAgoCumulative: number | null;
}

export interface SalesVelocityMetric {
  todaySold: number;
  avgDailySold: number;
  velocityPercent: number;
}

export interface ParetoMetric {
  eventName: string;
  cumulativeRevenuePercent: number;
  cumulativeEventsPercent: number;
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

export type DashboardTimeRange = '1d' | '7d' | '30d' | '90d' | '1y' | 'all';

export interface DashboardData {
  summary: EventSummary[];
  recentSales: Last7DaysSales[];
  trends: SubtotalByDateEvent[];
  shows: ShowDefinition[];
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
  leadTimes: BookingLeadTime[];
  hourlySales: HourlySalesMetric[];
  allEventNames: string[];
  basketSizes: BasketSizeMetric[];
  yieldScatter: YieldScatterPoint[];
  weeklyPacing: WeeklyPacingMetric[];
  salesVelocity: SalesVelocityMetric;
  velocity: SalesVelocityMetric;
  pareto: ParetoMetric[];
  lostRevenue: LostRevenueMetric[];
  priceBandEfficiency: PriceBandEfficiencyPoint[];
  timeDeltas: PerformanceTimeDelta[];
  calendarHeatmap: CalendarHeatmapPoint[];
  zeroSalesShows: ZeroSalesShow[];
  dataFreshness: DataFreshness;
  ghostShowsCount: number;
  dailyStats: ViewDailySalesStats[];
  metrics: {
    revenueChange: number;
    ticketsChange: number;
    globalOccupancy: number;
    occupancySold: number;
    occupancyCapacity: number;
  }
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
  firstPerformanceDate: string | null;
}

export enum FetchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
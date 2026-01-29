import React from 'react';
// FIX: Using comprehensive DashboardData from src/types/index to ensure all properties (channels, priceBands, etc.) are available
import { DashboardData } from '../../../types';

import SalesTrendChart from '../parts/SalesTrendChart';
import SalesVelocityGauge from '../parts/SalesVelocityGauge';
import EventYieldScatter from '../parts/EventYieldScatter';
import DayOfWeekChart from '../parts/DayOfWeekChart';
import BookingLeadTimeChart from '../parts/BookingLeadTimeChart';
import HourlySalesChart from '../parts/HourlySalesChart';
import LastWeekPerformanceTable from '../parts/LastWeekPerformanceTable';
import RecentTransactionsTable from '../parts/RecentTransactionsTable';
import PortfolioBreakdownCard from '../../../components/Cards/PortfolioBreakdownCard';

interface WidgetProps {
  data: DashboardData | null;
  meta?: {
    ghostShows?: any[];
    onFixGhosts?: () => void;
  };
}

export interface WidgetDefinition {
  id: string;
  name: string;
  colSpan: 'full' | '4' | '3' | '2' | '1';
  component: React.FC<WidgetProps>;
}

export const WIDGET_REGISTRY: Record<string, WidgetDefinition> = {
  card_portfolio_revenue: {
    id: 'card_portfolio_revenue',
    name: 'Portfolio Yield',
    colSpan: '2',
    component: ({ data }) => (
      <PortfolioBreakdownCard data={data} type="revenue" />
    ),
  },
  card_portfolio_tickets: {
    id: 'card_portfolio_tickets',
    name: 'Portfolio Volume',
    colSpan: '2',
    component: ({ data }) => (
      <PortfolioBreakdownCard data={data} type="tickets" />
    ),
  },
  chart_sales_trend: {
    id: 'chart_sales_trend',
    name: 'Growth Timeline',
    colSpan: 'full',
    component: ({ data }) =>
      data ? <SalesTrendChart data={data.trends} /> : null,
  },
  gauge_velocity: {
    id: 'gauge_velocity',
    name: 'Sales Momentum',
    colSpan: '1',
    component: ({ data }) =>
      data ? <SalesVelocityGauge data={data.salesVelocity} /> : null,
  },
  chart_yield_scatter: {
    id: 'chart_yield_scatter',
    name: 'Yield Matrix',
    colSpan: '1',
    component: ({ data }) =>
      data ? <EventYieldScatter data={data.yieldScatter} /> : null,
  },
  chart_hourly: {
    id: 'chart_hourly',
    name: 'Hourly Heatmap',
    colSpan: '2',
    component: ({ data }) =>
      data ? <HourlySalesChart data={data.hourlySales} /> : null,
  },
  chart_day_of_week: {
    id: 'chart_day_of_week',
    name: 'DOW DNA',
    colSpan: '1',
    component: ({ data }) =>
      data ? <DayOfWeekChart data={data.trends} /> : null,
  },
  chart_lead_time: {
    id: 'chart_lead_time',
    name: 'Booking Window',
    colSpan: '1',
    component: ({ data }) =>
      data ? <BookingLeadTimeChart data={data.leadTimes} /> : null,
  },
  table_transactions: {
    id: 'table_transactions',
    name: 'Live Ticker',
    colSpan: '2',
    component: ({ data }) =>
      data ? <RecentTransactionsTable data={data.recentSales} /> : null,
  },
  table_recent_performance: {
    id: 'table_recent_performance',
    name: 'Daily Ledger',
    colSpan: '2',
    component: ({ data }) =>
      data ? (
        <LastWeekPerformanceTable
          data={data.trends}
          preAggregatedData={data.dailyStats}
        />
      ) : null,
  },
};

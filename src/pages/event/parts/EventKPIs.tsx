import React, { useMemo } from 'react';
import { Ticket, PoundSterling, Target, Zap } from 'lucide-react';
import MetricCard from '../../../components/Cards/MetricCard';
import { EventDetailData } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/formatters';

interface Props {
  data: EventDetailData;
  firstPerfDate?: string | null;
}

const EventKPIs: React.FC<Props> = ({ data }) => {
  const targets = useMemo(() => {
    const totalCapacity = data.shows.reduce(
      (acc, s) => acc + (s.venue_total_capacity || 0),
      0
    );
    const totalRevenueTarget = data.shows.reduce(
      (acc, s) => acc + (Number(s.revenue_target) || 0),
      0
    );
    const totalSold = Number(data.summary.total_tickets_sold || 0);
    const totalRevenue = Number(data.summary.total_gross_value || 0);
    const ticketsLeft = Math.max(0, totalCapacity - totalSold);
    const revenueNeeded = Math.max(0, totalRevenueTarget - totalRevenue);

    return {
      totalCapacity,
      totalRevenueTarget,
      ticketsLeft,
      revenueNeeded,
      occPct: totalCapacity > 0 ? (totalSold / totalCapacity) * 100 : 0,
      finPct:
        totalRevenueTarget > 0 ? (totalRevenue / totalRevenueTarget) * 100 : 0,
      atp: Number(data.summary.average_ticket_price || 0),
    };
  }, [data.shows, data.summary]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      <MetricCard
        title="Portfolio Yield"
        value={formatCurrency(data.summary.total_gross_value)}
        icon={PoundSterling}
        variant="red"
        subValue={
          <div className="flex justify-between items-center mt-1 border-t border-white/5 pt-1">
            <span className="text-slate-600">
              Target: {formatCurrency(targets.totalRevenueTarget)}
            </span>
            <span className="text-red-500 font-black">
              {targets.finPct.toFixed(1)}%
            </span>
          </div>
        }
      />

      <MetricCard
        title="Total Admissions"
        value={formatNumber(data.summary.total_tickets_sold)}
        icon={Ticket}
        variant="green"
        status="good"
        subValue={
          <div className="flex justify-between items-center mt-1 border-t border-white/5 pt-1">
            <span className="text-slate-600">Utilization</span>
            <span className="text-emerald-500 font-black">
              {targets.occPct.toFixed(1)}%
            </span>
          </div>
        }
      />

      <MetricCard
        title="Average Yield"
        value={formatCurrency(targets.atp)}
        icon={Zap}
        variant="neutral"
        subValue={
          <div className="flex justify-between items-center mt-1 border-t border-white/5 pt-1">
            <span className="text-slate-600">Remaining</span>
            <span className="text-amber-500 font-black">
              {formatNumber(targets.ticketsLeft)} Seats
            </span>
          </div>
        }
      />

      <MetricCard
        title="Revenue Gap"
        value={formatCurrency(targets.revenueNeeded)}
        icon={Target}
        variant="red"
        status={targets.revenueNeeded <= 0 ? 'good' : 'neutral'}
        subValue={
          <div className="flex justify-between items-center mt-1 border-t border-white/5 pt-1">
            <span className="text-slate-600">Status</span>
            <span className="text-red-600 font-black uppercase tracking-widest">
              {targets.revenueNeeded <= 0 ? 'Goal Met' : 'Active'}
            </span>
          </div>
        }
      />
    </div>
  );
};

export default EventKPIs;

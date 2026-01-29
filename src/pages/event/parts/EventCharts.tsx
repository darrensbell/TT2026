import React from 'react';
import EventSalesChart from './EventSalesChart';
import CumulativePacingChart from './CumulativePacingChart';
import LifecycleDNA from './LifecycleDNA';
import { EventDetailData } from '../../../types';

interface Props {
  data: EventDetailData;
}

const EventCharts: React.FC<Props> = ({ data }) => {
  const onSaleDate = data.shows?.[0]?.on_sale_date || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <div className="h-full">
        <EventSalesChart data={data.salesHistory || []} />
      </div>

      <div className="flex flex-col gap-4">
        <CumulativePacingChart
          data={data.cumulative || []}
          stackedData={data.cumulativeStacked}
        />
        <LifecycleDNA
          eventName={data.summary?.event_name || ''}
          onSaleDate={onSaleDate}
          history={data.salesHistory || []}
        />
      </div>
    </div>
  );
};

export default EventCharts;

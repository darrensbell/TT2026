
import React from 'react';
import { CalendarHeatmapPoint } from '../../../types';
import GlassCard from '../../../components/UI/GlassCard';
import { formatCurrency } from '../../../utils/currency';

interface Props {
  data: CalendarHeatmapPoint[];
}

const CalendarIntensity: React.FC<Props> = ({ data }) => {
  // [54] Calendar Heatmap of Doom
  // Creates a year-long contribution graph
  
  const today = new Date();
  const dateMap = new Map<string, number>();
  data.forEach(d => dateMap.set(d.date, d.value));

  // Determine full year range
  const days = [];
  const numDays = 365; // Full year
  
  for (let i = numDays; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    days.push({
      date: dateStr,
      val: dateMap.get(dateStr) || 0,
      obj: d
    });
  }

  const maxVal = Math.max(...days.map(d => d.val), 100); 

  const getColor = (val: number) => {
    if (val === 0) return 'bg-slate-800/30';
    const intensity = val / maxVal;
    if (intensity < 0.2) return 'bg-emerald-950 border border-emerald-900';
    if (intensity < 0.4) return 'bg-emerald-900 border border-emerald-800';
    if (intensity < 0.6) return 'bg-emerald-700 border border-emerald-600';
    if (intensity < 0.8) return 'bg-emerald-500 border border-emerald-400';
    return 'bg-emerald-400 border border-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.5)]'; // "Doom" / Intense level
  };

  // Group by weeks for the grid layout
  const weeks: any[][] = [];
  let currentWeek: any[] = [];
  
  days.forEach((day) => {
     if (day.obj.getDay() === 0 && currentWeek.length > 0) { // Sunday start
        weeks.push(currentWeek);
        currentWeek = [];
     }
     currentWeek.push(day);
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  return (
    <GlassCard className="p-5 flex flex-col h-full overflow-hidden border-emerald-500/10">
      <div className="flex justify-between items-center mb-4">
         <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            Sales Intensity (365 Days)
         </h3>
         <div className="flex items-center gap-2 text-[9px] text-slate-500 uppercase font-bold">
            <span>Low</span>
            <div className="flex gap-0.5">
               <div className="w-2 h-2 bg-emerald-900 rounded-sm"></div>
               <div className="w-2 h-2 bg-emerald-700 rounded-sm"></div>
               <div className="w-2 h-2 bg-emerald-500 rounded-sm"></div>
               <div className="w-2 h-2 bg-emerald-400 rounded-sm shadow-sm"></div>
            </div>
            <span>High</span>
         </div>
      </div>
      
      <div className="flex-1 overflow-x-auto custom-scrollbar pb-2">
         <div className="flex gap-1 min-w-max h-full items-center">
            {weeks.map((week, wIdx) => (
               <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((day, dIdx) => (
                     <div 
                        key={day.date}
                        className={`w-3 h-3 rounded-sm ${getColor(day.val)} transition-all duration-300 hover:scale-150 hover:z-20 cursor-help relative group`}
                     >
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-30 font-mono border border-white/10">
                           {day.date}: {formatCurrency(day.val)}
                        </div>
                     </div>
                  ))}
               </div>
            ))}
         </div>
      </div>
    </GlassCard>
  );
};

export default CalendarIntensity;

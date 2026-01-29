import { supabase } from '../../supabaseClient/client';
import { ShowDefinition } from '../../types';

export const getAllShows = async (): Promise<ShowDefinition[]> => {
  // 1. Fetch Definition Registry
  const { data: shows, error: showsError } = await supabase
    .from('shows')
    .select('*');

  if (showsError) throw showsError;

  // 2. Fetch Closing Dates (Derived from Sales)
  const { data: dates, error: datesError } = await supabase
    .from('view_event_closing_dates')
    .select('event_name, last_performance_date');

  if (datesError) {
    console.warn('Could not fetch closing dates', datesError);
    return shows as ShowDefinition[];
  }

  // 3. Merge Data
  const dateMap = new Map<string, string>();
  dates.forEach((d: any) => {
    if (d.event_name && d.last_performance_date) {
      dateMap.set(d.event_name, d.last_performance_date);
    }
  });

  return shows.map((s: any) => ({
    ...s,
    last_performance_date: dateMap.get(s.event_name),
  })) as ShowDefinition[];
};

export const getShowsByEvent = async (
  eventName: string
): Promise<ShowDefinition[]> => {
  const { data, error } = await supabase
    .from('shows')
    .select('*')
    .eq('event_name', eventName);

  if (error) throw error;
  return data as ShowDefinition[];
};

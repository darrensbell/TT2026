
import { supabase } from '../../supabaseClient/client';
import { ShowMetadata, HistoricalBenchmark } from '../../types';
import { HistoricalAdjustment } from '../../ai/forecasting/types';

export const getShowMetadata = async (eventName: string): Promise<ShowMetadata | null> => {
  const { data, error } = await supabase
    .from('show_metadata')
    .select('*')
    .eq('event_name', eventName)
    .maybeSingle();

  if (error) console.warn("Error fetching metadata:", error);
  return data as ShowMetadata | null;
};

export const saveShowMetadata = async (metadata: ShowMetadata) => {
  const { error } = await supabase
    .from('show_metadata')
    .upsert({
      event_name: metadata.event_name,
      genre: metadata.genre,
      scale: metadata.scale,
      rating: metadata.rating,
      manual_opening_date: metadata.manual_opening_date || null,
      manual_closing_date: metadata.manual_closing_date || null
    });

  if (error) throw error;
};

/**
 * ITEM 28: Auto-Cross-Pollinating Benchmarks
 * If a specific event has no benchmark data, calculate the average for its GENRE + SCALE.
 */
export const getGenreBenchmarks = async (genre: string, scale: string): Promise<HistoricalBenchmark[]> => {
  const { data, error } = await supabase
    .from('view_historical_benchmarks')
    .select('*')
    .eq('genre', genre)
    .eq('scale', scale);

  if (error || !data || data.length === 0) {
    // Fallback: If no exact genre+scale match, widen search to just Genre
    const { data: fallback } = await supabase
      .from('view_historical_benchmarks')
      .select('*')
      .eq('genre', genre);
    return fallback || [];
  }
  return data as HistoricalBenchmark[];
};

export const getLearnedPatterns = async (tags: string[]): Promise<HistoricalAdjustment[]> => {
  if (tags.length === 0) return [];
  const { data, error } = await supabase
    .from('view_cortex_tag_intelligence')
    .select('*')
    .in('tag', tags);
  
  if (error) return [];
  
  return data.map((d: any) => ({
    tag: d.tag,
    category: d.category,
    impact: Number(d.avg_impact),
    count: Number(d.occurrence_count)
  }));
};


import { supabase } from '../../supabaseClient/client';

export interface ForecastingRule {
  id: string;
  category: string;
  rule_key: string;
  rule_text: string;
  weight_impact: number;
  event_name?: string | null;
  is_active: boolean;
}

export interface MarketingEvent {
  id: string;
  event_name?: string | null;
  event_date: string;
  event_type: 'PRESS' | 'CAST' | 'MEDIA' | 'OTHER';
  description: string;
  spend_amount: number;
  impact_multiplier: number;
}

// --- RULES MANAGEMENT ---

export const getForecastingRules = async (eventName?: string): Promise<ForecastingRule[]> => {
  try {
    let query = supabase
      .from('forecasting_rules')
      .select('*')
      .eq('is_active', true);

    const { data, error } = await query;

    if (error) {
      console.warn("Could not fetch forecasting rules:", error.message);
      return [];
    }

    // Filter in memory to handle "Global OR Specific" logic effectively
    // We want all Global Rules (null event_name) AND any rules matching this specific event
    return (data as ForecastingRule[]).filter(r => 
        !r.event_name || (eventName && r.event_name === eventName)
    );
  } catch (e) {
    console.error("Failed to load forecasting rules:", e);
    return [];
  }
};

export const addForecastingRule = async (rule: Partial<ForecastingRule>) => {
  const { error } = await supabase
    .from('forecasting_rules')
    .insert({
        category: rule.category,
        rule_key: rule.rule_key || `CUSTOM_${Date.now()}`,
        rule_text: rule.rule_text,
        weight_impact: rule.weight_impact,
        event_name: rule.event_name || null,
        is_active: true
    });
  if (error) throw error;
};

export const updateForecastingRule = async (id: string, updates: Partial<ForecastingRule>) => {
  const { error } = await supabase
    .from('forecasting_rules')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
};

export const deleteForecastingRule = async (id: string) => {
  const { error } = await supabase
    .from('forecasting_rules')
    .delete()
    .eq('id', id);
  if (error) throw error;
};

// --- TIMELINE / MARKETING EVENTS ---

export const getMarketingEvents = async (eventName?: string): Promise<MarketingEvent[]> => {
  try {
    const { data, error } = await supabase
      .from('marketing_events')
      .select('*')
      .order('event_date', { ascending: true });

    if (error) throw error;

    // Filter: Global events (null name) OR Specific events
    return (data as MarketingEvent[]).filter(e => 
        !e.event_name || (eventName && e.event_name === eventName)
    );
  } catch (e) {
    console.error("Failed to load marketing events:", e);
    return [];
  }
};

export const addMarketingEvent = async (evt: Partial<MarketingEvent>) => {
  const { error } = await supabase
    .from('marketing_events')
    .insert({
        event_name: evt.event_name || null,
        event_date: evt.event_date,
        event_type: evt.event_type,
        description: evt.description,
        spend_amount: evt.spend_amount || 0,
        impact_multiplier: evt.impact_multiplier || 1.0
    });
  if (error) throw error;
};

export const updateMarketingEvent = async (id: string, updates: Partial<MarketingEvent>) => {
  const { error } = await supabase
    .from('marketing_events')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
};

export const deleteMarketingEvent = async (id: string) => {
  const { error } = await supabase
    .from('marketing_events')
    .delete()
    .eq('id', id);
  if (error) throw error;
};

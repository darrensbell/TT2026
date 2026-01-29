import { supabase } from '../../supabaseClient/client';
import { ShowDefinition } from '../../types';

export interface VaultStats {
  month_name: string;
  month_num: number;
  day_name: string;
  day_num: number;
  total_revenue: number;
  total_tickets: number;
}

export interface VaultKPIs {
  archived_count: number;
  lifetime_gross: number;
  lifetime_tickets: number;
  lifetime_atp: number;
}

// Helper to get unique archived event names
const getArchivedEventNames = async (): Promise<string[]> => {
  const { data, error } = await supabase
    .from('shows')
    .select('event_name')
    .eq('is_archived', true);

  if (error) throw error;

  // Deduplicate names (e.g. Matinee vs Evening rows)
  return Array.from(new Set(data.map((d: any) => d.event_name)));
};

export const getVaultStats = async (): Promise<VaultStats[]> => {
  try {
    const eventNames = await getArchivedEventNames();

    if (eventNames.length === 0) return [];

    // Query trusted subtotal view directly for these events
    const { data, error } = await supabase
      .from('subtotal_by_date_event')
      .select('transaction_date, total_gross_value, total_tickets_sold')
      .in('event_name', eventNames);

    if (error) {
      console.warn('Error fetching vault stats:', error);
      return [];
    }

    // Client-side transformation to match VaultStats shape
    // This granular data allows the Dashboard to aggregate freely
    return data.map((row: any) => {
      const d = new Date(row.transaction_date);
      return {
        month_name: d.toLocaleString('en-GB', { month: 'short' }),
        month_num: d.getMonth(),
        day_name: d.toLocaleString('en-GB', { weekday: 'short' }),
        day_num: d.getDay(),
        total_revenue: Number(row.total_gross_value || 0),
        total_tickets: Number(row.total_tickets_sold || 0),
      };
    });
  } catch (e) {
    console.error('Vault stats failure', e);
    return [];
  }
};

export const getVaultKPIs = async (): Promise<VaultKPIs | null> => {
  try {
    const eventNames = await getArchivedEventNames();

    if (eventNames.length === 0) {
      return {
        archived_count: 0,
        lifetime_gross: 0,
        lifetime_tickets: 0,
        lifetime_atp: 0,
      };
    }

    // Query trusted subtotal view directly to avoid duplicate joins
    const { data, error } = await supabase
      .from('subtotal_by_date_event')
      .select('total_gross_value, total_tickets_sold')
      .in('event_name', eventNames);

    if (error) {
      console.warn('Error fetching vault KPIs:', error);
      return null;
    }

    const gross = data.reduce(
      (acc: number, r: any) => acc + Number(r.total_gross_value || 0),
      0
    );
    const tickets = data.reduce(
      (acc: number, r: any) => acc + Number(r.total_tickets_sold || 0),
      0
    );

    return {
      archived_count: eventNames.length,
      lifetime_gross: gross,
      lifetime_tickets: tickets,
      lifetime_atp: tickets > 0 ? gross / tickets : 0,
    };
  } catch (e) {
    console.error('Vault KPI failure', e);
    return null;
  }
};

export const getArchivedShows = async (): Promise<ShowDefinition[]> => {
  const { data, error } = await supabase
    .from('shows')
    .select('*')
    .eq('is_archived', true)
    .order('event_name', { ascending: true });

  if (error) throw error;
  return data as ShowDefinition[];
};

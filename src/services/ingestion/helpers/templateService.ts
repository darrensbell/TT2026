// I have read the Governance File
import { supabase } from '../../../supabaseClient/client';

export interface ImportTemplate {
  venue_name: string;
  header_fingerprint: string;
  column_mapping: Record<string, string>;
}

/**
 * Generates a stable fingerprint from an array of headers.
 * Sorts and joins headers to ensure consistency regardless of column order.
 */
export const generateHeaderFingerprint = async (
  headers: string[]
): Promise<string> => {
  const sortedHeaders = [...headers].sort().join('|');
  const encoder = new TextEncoder();
  const data = encoder.encode(sortedHeaders);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const findTemplateByFingerprint = async (
  fingerprint: string
): Promise<ImportTemplate | null> => {
  const { data, error } = await supabase
    .from('import_templates')
    .select('*')
    .eq('header_fingerprint', fingerprint)
    .maybeSingle();

  if (error || !data) return null;
  return data as ImportTemplate;
};

export const saveTemplate = async (template: ImportTemplate): Promise<void> => {
  const { error } = await supabase.from('import_templates').upsert(
    {
      venue_name: template.venue_name,
      header_fingerprint: template.header_fingerprint,
      column_mapping: template.column_mapping,
    },
    { onConflict: 'header_fingerprint' }
  );

  if (error) throw error;
};

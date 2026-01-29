import Papa from 'papaparse';
import { supabase } from '../supabaseClient/client';

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

const generateId = async (row: any): Promise<string> => {
  const msg = `${row['Event Name']}|${row['Transaction Completed Date Time']}|${row['Sold Tickets']}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(msg);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .substring(0, 32);
};

export const processIngestion = async (csvText: string) => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: async (results) => {
        try {
          const transformed = await Promise.all(
            results.data.map(async (row: any) => ({
              event_name: row['Event Name'],
              transaction_date:
                row['Transaction Completed Date Time']?.split(' ')[0],
              sold_tickets: parseInt(row['Sold Tickets'] || '0'),
              sold_gross_value: parseFloat(
                row['Sold Gross Value']?.replace(/[£,]/g, '') || '0'
              ),
              sales_id: await generateId(row),
            }))
          );

          const { error } = await supabase
            .from('sales')
            .upsert(transformed, { onConflict: 'sales_id' });
          if (error) throw error;

          window.dispatchEvent(new Event('sales-data-updated'));
          resolve({ count: transformed.length });
        } catch (e) {
          reject(e);
        }
      },
    });
  });
};

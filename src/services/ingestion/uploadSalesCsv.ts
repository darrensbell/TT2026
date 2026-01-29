// I have read the Governance File
import Papa from 'papaparse';
import { validateAndTransform } from './helpers/rowProcessor';
import {
  batchUpsert,
  logImport,
  checkMissingDefinitions,
} from './helpers/database';

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

export interface IngestionResult {
  success: boolean;
  message: string;
  detectedVenue?: string;
  details?: {
    totalRows: number;
    inserted: number;
    skipped: number;
    errors: string[];
    sampleId?: string;
  };
  missingDefinitions?: MissingShowDefinition[];
  needsMapping?: boolean;
  foundHeaders?: string[];
  rawFile?: File | string;
}

export const processCsvData = async (
  csvContent: string,
  sourceName: string,
  fileSize: number,
  columnMapping: Record<string, string>,
  detectedVenue?: string
): Promise<IngestionResult> => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim().replace(/^\ufeff/, ''),
      complete: async (results) => {
        try {
          const headers = results.meta.fields || [];

          const { transformedData, errors, csvShowConfigs } =
            await validateAndTransform(
              results.data as any[],
              headers,
              columnMapping
            );

          if (errors.length > 0) {
            const displayErrors = errors.slice(0, 10);
            if (errors.length > 10)
              displayErrors.push(`...and ${errors.length - 10} more errors.`);
            throw new Error(
              `Validation Failed. No records imported.\n${displayErrors.join('\n')}`
            );
          }

          const missingDefinitions =
            await checkMissingDefinitions(csvShowConfigs);
          const totalProcessed = await batchUpsert(transformedData);

          await logImport(
            sourceName,
            totalProcessed,
            fileSize,
            csvContent.substring(0, 500),
            detectedVenue
          );

          resolve({
            success: true,
            message: `Processed ${totalProcessed} records.`,
            detectedVenue,
            details: {
              totalRows: results.data.length,
              inserted: totalProcessed,
              skipped: 0,
              errors: [],
              sampleId: transformedData[0]?.sales_id,
            },
            missingDefinitions,
          });
        } catch (err: any) {
          console.error('Ingestion Error:', err);
          reject(err);
        }
      },
      error: (err: any) => {
        reject(new Error(`CSV Parsing Error: ${err.message}`));
      },
    });
  });
};

export const uploadSalesCsv = async (
  file: File,
  columnMapping: Record<string, string>,
  venueName?: string
): Promise<IngestionResult> => {
  const rawContent = await file.text();
  return processCsvData(
    rawContent,
    file.name,
    file.size,
    columnMapping,
    venueName
  );
};

export const processRawCsvText = async (
  text: string,
  columnMapping: Record<string, string>,
  venueName?: string
): Promise<IngestionResult> => {
  const size = new Blob([text]).size;
  return processCsvData(
    text,
    'Clipboard_Paste.csv',
    size,
    columnMapping,
    venueName
  );
};

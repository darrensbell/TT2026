// I have read the Governance File
import { generateDeterministicId } from './hashing';

const parseDateTime = (dateStr: string) => {
  if (!dateStr) return null;
  try {
    const cleanStr = dateStr.trim();
    const parts = cleanStr.split(' ');
    const datePart = parts[0];
    const timePart = parts[1] || '00:00:00';

    let day, month, year;

    if (datePart.includes('/')) {
      const dParts = datePart.split('/');
      if (dParts.length !== 3) return null;
      day = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1;
      year = parseInt(dParts[2], 10);
    } else if (datePart.includes('-')) {
      const dParts = datePart.split('-');
      if (dParts.length !== 3) return null;
      year = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1;
      day = parseInt(dParts[2], 10);
    } else {
      return null;
    }

    const timeParts = timePart.split(':');
    const hour = parseInt(timeParts[0] || '0', 10);
    const minute = parseInt(timeParts[1] || '0', 10);
    const second = parseInt(timeParts[2] || '0', 10);

    const dateObj = new Date(Date.UTC(year, month, day, hour, minute, second));
    if (isNaN(dateObj.getTime())) return null;

    return {
      isoTimestamp: dateObj.toISOString(),
      dateOnly: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      dayOfWeek: [
        'SUNDAY',
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
        'SATURDAY',
      ][dateObj.getUTCDay()],
    };
  } catch {
    return null;
  }
};

const cleanNumber = (val: string | number | null | undefined): number => {
  if (val === null || val === undefined || val === '') return 0;
  const str = String(val).trim();
  if (str === '-' || str === '–' || str === '—') return 0;
  return parseFloat(str.replace(/[£$,]/g, ''));
};

const cleanInt = (val: string | number | null | undefined): number => {
  if (val === null || val === undefined || val === '') return 0;
  const str = String(val).trim();
  if (str === '-' || str === '–' || str === '—') return 0;
  return parseInt(str.replace(/[,]/g, ''), 10);
};

export const REQUIRED_HEADERS = [
  'Event Name',
  'Transaction Completed Date Time',
  'Sold Tickets',
  'Sold Gross Value',
];

export const OPTIONAL_HEADERS = [
  'Channel Name',
  'Price Band Name',
  'Performance Date Time',
  'Performance Start Time',
  'Transaction Completed At',
  'Comp Tickets',
];

export const ALL_SUPPORTED_HEADERS = [...REQUIRED_HEADERS, ...OPTIONAL_HEADERS];

export const checkHeaders = (fields: string[]): string[] => {
  return REQUIRED_HEADERS.filter((h) => !fields.includes(h));
};

export const validateAndTransform = async (
  rows: any[],
  fields: string[],
  columnMapping?: Record<string, string>
) => {
  const normalizedRows = rows.map((row) => {
    if (!columnMapping) return row;
    const newRow: any = {};
    ALL_SUPPORTED_HEADERS.forEach((sysKey) => {
      const csvKey = columnMapping[sysKey];
      if (csvKey && row[csvKey] !== undefined) {
        newRow[sysKey] = row[csvKey];
      }
    });
    return newRow;
  });

  if (!columnMapping) {
    const missingHeaders = checkHeaders(fields);
    if (missingHeaders.length > 0) {
      const err: any = new Error(
        `Missing columns: ${missingHeaders.join(', ')}`
      );
      err.code = 'MISSING_HEADERS';
      err.found = fields;
      throw err;
    }
  }

  if (normalizedRows.length === 0) throw new Error('File is empty.');

  const errors: string[] = [];
  const transformedData: any[] = [];
  const csvShowConfigs = new Set<string>();
  const rowOccurrenceMap = new Map<string, number>();

  for (let i = 0; i < normalizedRows.length; i++) {
    const row = normalizedRows[i];
    const rowNum = i + 2;

    if (!row['Event Name']) continue;

    const transDT = parseDateTime(row['Transaction Completed Date Time']);
    if (!transDT) {
      errors.push(
        `Row ${rowNum}: Invalid Transaction Date '${row['Transaction Completed Date Time']}'`
      );
      continue;
    }

    const sold_gross_value = cleanNumber(row['Sold Gross Value']);
    const sold_tickets = cleanInt(row['Sold Tickets']);
    const comp_tickets = cleanInt(row['Comp Tickets']);

    if (isNaN(sold_gross_value) || isNaN(sold_tickets)) {
      errors.push(`Row ${rowNum}: Invalid numeric values`);
      continue;
    }

    const perfDT = parseDateTime(row['Performance Date Time']);
    const transCompletedAt = parseDateTime(row['Transaction Completed At']);

    let show_time = 'Evening';
    const rawStartTime = row['Performance Start Time'];
    if (rawStartTime) {
      const hour = parseInt(rawStartTime.split(':')[0], 10);
      if (!isNaN(hour)) {
        if (hour >= 13 && hour <= 16) show_time = 'Matinee';
        else if (hour > 16 && hour < 24) show_time = 'Evening';
        else show_time = 'Morning';
      }
    }

    const eventName = row['Event Name'];
    csvShowConfigs.add(`${eventName}|${show_time}`);

    const channel = row['Channel Name'] || null;
    const priceBand = row['Price Band Name'] || null;

    const baseFingerprint = `${eventName}|${transDT.isoTimestamp}|${perfDT?.isoTimestamp || 'null'}|${sold_tickets}|${sold_gross_value}|${channel || 'null'}|${priceBand || 'null'}`;
    const currentCount = rowOccurrenceMap.get(baseFingerprint) || 0;
    rowOccurrenceMap.set(baseFingerprint, currentCount + 1);

    const sales_id = await generateDeterministicId(
      eventName,
      transDT.isoTimestamp,
      perfDT?.isoTimestamp || null,
      sold_tickets,
      sold_gross_value,
      channel,
      priceBand,
      currentCount
    );

    transformedData.push({
      transaction_completed_date_time: transDT.isoTimestamp,
      event_name: eventName,
      channel_name: channel,
      price_band_name: priceBand,
      performance_date_time: perfDT?.isoTimestamp || null,
      performance_start_time: rawStartTime || null,
      transaction_completed_at: transCompletedAt?.isoTimestamp || null,
      sold_tickets,
      comp_tickets,
      sold_gross_value,
      sales_id,
      transaction_date: transDT.dateOnly,
      performance_date: perfDT?.dateOnly || null,
      show_time,
      atp: sold_tickets > 0 ? sold_gross_value / sold_tickets : 0,
      transaction_dow: transDT.dayOfWeek,
    });
  }

  return { transformedData, errors, csvShowConfigs };
};

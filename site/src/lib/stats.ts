import csv from '~/data/meds.csv?raw';
import { parseCsv } from '~/lib/csv';

export function catalogStats() {
  const [header, ...records] = parseCsv(csv);
  const g = header.indexOf('Group Name');
  return { count: records.length, groups: new Set(records.map((r) => r[g].trim())).size };
}

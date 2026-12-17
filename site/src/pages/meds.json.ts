import type { APIRoute } from 'astro';
import csv from '~/data/meds.csv?raw';
import { parseCsv } from '~/lib/csv';

// Built once at build time. Row shape: [drugCode, name, unitSize, mrp, groupIndex].
export const GET: APIRoute = () => {
  const [header, ...records] = parseCsv(csv);
  const col = (n: string) => {
    const i = header.indexOf(n);
    if (i < 0) throw new Error(`meds.csv is missing column ${n}`);
    return i;
  };
  const iCode = col('Drug Code');
  const iName = col('Generic Name');
  const iUnit = col('Unit Size');
  const iMrp = col('MRP');
  const iGroup = col('Group Name');
  const groups = [...new Set(records.map((r) => r[iGroup].trim()))].sort((a, b) => a.localeCompare(b));
  const index = new Map(groups.map((g, i) => [g, i]));
  const rows = records.map((r) => {
    const mrp = Number(r[iMrp]);
    if (!Number.isFinite(mrp)) throw new Error(`Bad MRP for drug ${r[iCode]}: ${r[iMrp]}`);
    return [r[iCode].trim(), r[iName].replace(/\s+/g, ' ').trim(), r[iUnit].trim(), mrp, index.get(r[iGroup].trim())];
  });
  return new Response(JSON.stringify({ groups, rows }), { headers: { 'Content-Type': 'application/json' } });
};

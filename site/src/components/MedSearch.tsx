import { useEffect, useMemo, useState } from 'react';

type Row = [string, string, string, number, number];
interface Data { groups: string[]; rows: Row[] }

const PAGE = 50;
const rupee = (n: number) => n > 0 ? `Rs ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Price not published';
const byPrice = (a: Row, b: Row, direction = 1) =>
  Number(b[3] > 0) - Number(a[3] > 0) || direction * (a[3] - b[3]) || a[1].localeCompare(b[1]);

export default function MedSearch({ dataUrl }: { dataUrl: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(-1);
  const [sort, setSort] = useState<'name' | 'low' | 'high'>('name');
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    fetch(dataUrl)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<Data>; })
      .then(setData)
      .catch((e: Error) => setError(`Could not load the medicine list (${e.message}). Reload the page to try again.`));
  }, [dataUrl]);

  const results = useMemo(() => {
    if (!data) return [];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const out = data.rows.filter((r) => (group < 0 || r[4] === group) && words.every((w) => r[1].toLowerCase().includes(w)));
    if (sort === 'low') out.sort((a, b) => byPrice(a, b));
    else if (sort === 'high') out.sort((a, b) => byPrice(a, b, -1));
    else out.sort((a, b) => a[1].localeCompare(b[1]));
    return out;
  }, [data, q, group, sort]);

  useEffect(() => setShown(PAGE), [q, group, sort]);

  const toggle = (code: string) =>
    setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : p.length >= 4 ? p : [...p, code]));
  const compared = data ? picked.map((c) => data.rows.find((r) => r[0] === c)).filter((r): r is Row => !!r) : [];

  const field = 'h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground';

  if (error) return <p role="alert" className="rounded-md border border-border bg-muted p-4">{error}</p>;
  if (!data) return <p role="status" className="text-muted-foreground">Loading the medicine list…</p>;

  return (
    <section aria-label="Medicine search">
      <div className="grid gap-3 sm:grid-cols-[2fr_1.5fr_1fr]">
        <label className="grid min-w-0 gap-1 text-sm font-medium">
          Search by medicine name
          <input type="search" name="medicine" className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: paracetamol 500…" autoComplete="off" />
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-medium">
          Category
          <select name="category" className={field} value={group} onChange={(e) => setGroup(Number(e.target.value))}>
            <option value={-1}>All categories</option>
            {data.groups.map((g, i) => <option key={g} value={i}>{g}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-medium">
          Sort
          <select name="sort" className={field} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="name">Name, A to Z</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
      </div>

      {compared.length > 0 && (
        <div role="region" aria-label="Price comparison" tabIndex={0} className="mt-6 max-w-full overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[26rem] text-left text-sm">
            <caption className="p-3 text-left font-semibold">
              Price compare ({compared.length} of 4 selected)
              <button type="button" className="ml-3 min-h-10 cursor-pointer px-2 font-normal underline underline-offset-4 hover:bg-muted" onClick={() => setPicked([])}>Clear</button>
            </caption>
            <thead className="bg-muted">
              <tr><th scope="col" className="p-3">Medicine</th><th scope="col" className="p-3">Pack</th><th scope="col" className="p-3">MRP</th></tr>
            </thead>
            <tbody>
              {[...compared].sort((a, b) => byPrice(a, b)).map((r, i) => (
                <tr key={r[0]} className="border-t border-border">
                  <th scope="row" className="min-w-48 p-3 font-normal">{r[1]}{i === 0 && compared.length > 1 && r[3] > 0 ? ' (lowest)' : ''}</th>
                  <td className="p-3">{r[2]}</td>
                  <td className="p-3 tabular-nums">{rupee(r[3])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-sm text-muted-foreground" role="status" aria-live="polite">
        {results.length.toLocaleString('en-IN')} of {data.rows.length.toLocaleString('en-IN')} medicines. Tick up to 4 to compare prices.
      </p>

      <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
        {results.slice(0, shown).map((r) => (
          <li key={r[0]} className="grid grid-cols-[1rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 p-3 sm:grid-cols-[1rem_minmax(0,1fr)_auto]">
            <input
              type="checkbox"
              id={`m-${r[0]}`}
              className="mt-1.5 size-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
              checked={picked.includes(r[0])}
              disabled={!picked.includes(r[0]) && picked.length >= 4}
              onChange={() => toggle(r[0])}
            />
            <label htmlFor={`m-${r[0]}`} className="min-w-0 cursor-pointer">
              <span className="block font-medium">{r[1]}</span>
              <span className="block text-sm text-muted-foreground">{r[2]} · {data.groups[r[4]]} · code {r[0]}</span>
            </label>
            <span className="col-start-2 min-w-0 font-semibold tabular-nums sm:col-start-auto sm:text-right">{rupee(r[3])}</span>
          </li>
        ))}
        {results.length === 0 && <li className="p-4 text-muted-foreground">No medicine matches. Try fewer words.</li>}
      </ul>

      {shown < results.length && (
        <button type="button" className="mt-4 min-h-10 cursor-pointer rounded-md border border-input bg-background px-4 py-2 font-medium hover:bg-muted" onClick={() => setShown((s) => s + PAGE)}>
          Show more ({results.length - shown} left)
        </button>
      )}
    </section>
  );
}

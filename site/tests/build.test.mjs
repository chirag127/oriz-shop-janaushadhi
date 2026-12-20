// Build-output checks. Run after `pnpm build` (output in out/, served at /shop/janaushadhi/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const BASE = '/shop/janaushadhi/';
const pages = [
  { file: 'out/index.html', href: BASE, label: 'Medicine catalog' },
  { file: 'out/kendra/index.html', href: `${BASE}kendra/`, label: 'Find a Kendra' },
  { file: 'out/about/index.html', href: `${BASE}about/`, label: 'About the data' },
];
const read = (f) => fs.readFileSync(f, 'utf8');
const part = (html, re, what) => {
  const m = html.match(re)?.[0];
  assert.ok(m, `${what} is missing`);
  return m;
};

for (const p of pages) {
  test(`${p.file}: kit header with Shop then Jan Aushadhi, no pills, not sticky`, () => {
    const header = part(read(p.file), /<header data-oriz-header[\s\S]*?<\/header>/, 'kit header (data-oriz-header)');
    assert.doesNotMatch(header, /rounded-full/, 'header must not use rounded-full pills');
    assert.doesNotMatch(header, /\bsticky\b/, 'header must not be sticky');
    const nav = part(header, /<nav aria-label="Sections"[\s\S]*?<\/nav>/, 'header nav');
    const labels = [...nav.matchAll(/<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*</g)].map((m) => `${m[2]}=${m[1]}`);
    assert.deepEqual(labels.slice(0, 2), ['Shop=/shop/', `Jan Aushadhi=${BASE}`]);
  });

  test(`${p.file}: kit sidebar marks "${p.label}" as the current page`, () => {
    const sidebar = part(read(p.file), /<nav aria-label="Sidebar"[\s\S]*?<\/nav>/, 'kit sidebar nav');
    assert.match(sidebar, /href="\/shop\/"[^>]*>\s*Shop home\s*</);
    assert.match(sidebar, /data-oriz-sidebar-heading[^>]*>Jan Aushadhi</);
    const items = [...sidebar.matchAll(/<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*</g)].map((m) => m[2]);
    assert.deepEqual(items, ['Shop home', 'Medicine catalog', 'Find a Kendra', 'About the data']);
    const current = [...sidebar.matchAll(/<a href="([^"]+)" aria-current="page" class="[^"]*bg-muted/g)].map((m) => m[1]);
    assert.deepEqual(current, [p.href], 'exactly the current page gets aria-current and bg-muted');
  });

  test(`${p.file}: kit footer with AGPL-3.0-or-later, Cookies link, one More column, no MIT`, () => {
    const html = read(p.file);
    const footer = part(html, /<footer[\s\S]*?<\/footer>/, 'footer');
    assert.match(footer, /Open source under <a[^>]*>AGPL-3\.0-or-later<\/a>/);
    assert.match(footer, /href="\/legal\/cookies\/"[^>]*>Cookies</);
    assert.equal([...footer.matchAll(/aria-label="Footer: More"/g)].length, 1, 'only the kit adds a More column');
    assert.doesNotMatch(html, /\bMIT\b/);
    assert.doesNotMatch(html, /Cookie policy/);
  });

  test(`${p.file}: page uses the kit page frame and unique landmark labels`, () => {
    const html = read(p.file);
    assert.match(html, /data-oriz-frame-content/, 'kit PageFrame content column is missing');
    const labels = [...html.matchAll(/<nav aria-label="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(labels).size, labels.length, `duplicate nav labels: ${labels.join(', ')}`);
  });
}

test('catalog page ships the medicine search island and the data file', () => {
  const html = read('out/index.html');
  assert.match(html, /<astro-island[^>]*component-url="[^"]*MedSearch[^"]*"/, 'MedSearch island is missing');
  assert.match(html, /dataUrl&quot;:\[0,&quot;\/shop\/janaushadhi\/meds\.json&quot;\]/, 'search data URL');
  const data = JSON.parse(read('out/meds.json'));
  assert.ok(data.groups.length > 10, 'groups');
  assert.equal(data.rows.length, 2439, 'row count from meds.csv');
  for (const r of data.rows) {
    assert.equal(r.length, 5);
    // Some source rows have MRP 0 (price not published); the build rejects only non-numbers.
    assert.ok(Number.isFinite(r[3]) && r[3] >= 0, `MRP for ${r[0]}`);
    assert.ok(Number.isInteger(r[4]) && r[4] >= 0 && r[4] < data.groups.length, `group for ${r[0]}`);
  }
});

test('Kendra finder lists the official locators as kit link cards', () => {
  const html = read('out/kendra/index.html');
  for (const href of [
    'https://janaushadhi.gov.in/KendraDetails.aspx',
    'https://janaushadhi.gov.in/ProductList.aspx',
    'https://janaushadhi.gov.in/',
  ]) {
    assert.match(html, new RegExp(`<a href="${href.replace(/[.?]/g, '\\$&')}" class="group/card `), `${href} card`);
  }
  assert.ok([...html.matchAll(/data-oriz-card-description/g)].length >= 3, 'cards need a one-line description');
});

test('site CSS includes the kit shell classes (ghost nav buttons have h-9)', () => {
  const dir = 'out/_astro';
  const css = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => read(`${dir}/${f}`))
    .join('\n');
  assert.match(css, /\.h-9\s*\{/, 'h-9 class missing: shell.css not imported');
  assert.match(css, /\.rounded-\\\[0\\\.5rem\\\]/, 'fixed nav radius class missing');
});

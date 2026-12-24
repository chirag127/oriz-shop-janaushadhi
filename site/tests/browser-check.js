async page => {
  await page.unroute('**/*');
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== '127.0.0.1') return route.abort();
    if (url.pathname.endsWith('/meds.json')) return route.fulfill({ json: {
      groups: ['Synthetic'], rows: [
        ['001', 'Alpha unpublished', '10 tablets', 0, 0],
        ['002', 'Beta published', '10 tablets', 12, 0],
        ['003', 'Gamma published', '10 tablets', 24, 0],
      ],
    } });
    return route.continue();
  });
  await page.goto('http://127.0.0.1:49340/tests/medicine-fixture.html');
  await page.getByRole('searchbox').waitFor();
  await page.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('low');
  const items = page.getByRole('region', { name: 'Medicine search' }).locator('ul > li');
  const first = await items.first().innerText();
  const failures = [];
  if (!first.includes('Beta published')) failures.push('unpublished MRP is sorted as the cheapest price');
  const unknown = items.filter({ hasText: 'Alpha unpublished' });
  if (!(await unknown.innerText()).includes('Price not published')) failures.push('unpublished MRP is displayed as Rs 0.00');
  await page.getByRole('checkbox').nth(0).check();
  await page.getByRole('checkbox').nth(1).check();
  await page.getByRole('checkbox').nth(2).check();
  const rows = page.getByRole('table').locator('tbody tr');
  if (!(await rows.first().innerText()).includes('Beta published')) failures.push('unpublished MRP wins price comparison');
  await page.getByRole('searchbox').fill('no synthetic match');
  await page.getByText('No medicine matches. Try fewer words.').waitFor();
  if (failures.length) throw new Error(failures.join('; '));
  return { result: 'PASS', comparison: await rows.allInnerTexts() };
}

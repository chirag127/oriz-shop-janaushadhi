# oriz-shop-janaushadhi

Unofficial catalog of Jan Aushadhi generic medicines. Client-side search and price compare, plus links to the official Kendra locator. Served at `/shop/janaushadhi/`.

It is not a pharmacy, not official, and not medical advice. There is no cart, checkout, payment or database.

## Data

`site/src/data/meds.csv` is a copy of `meds.csv` from
https://github.com/chirag127/janaushadhi-ecommerce-astro at commit
581b23d1eb867536c62a4c72fc9b859419cd47be (23 November 2026). 2,439 products. Unchecked and not refreshed. The original repo is MIT licensed; the data is a published government product list.

Zero MRPs in the source mean the price is not published, not that the product is free. Search and comparison label these prices as unavailable and place them after published prices in either price sort.

## Build

```
cd site
pnpm install
pnpm build   # output in site/out
```

## Local browser regression

`site/tests/medicine-fixture.html` renders the real search component against synthetic data; it is not a replacement for testing the shared site shell. From `site/`, use the already installed Vite CLI with `--host 127.0.0.1 --port 49340 --strictPort`, then an already installed Playwright CLI and Edge:

```bash
playwright-cli -s=jana-check open about:blank --browser=msedge
playwright-cli -s=jana-check run-code --filename=tests/browser-check.js
playwright-cli -s=jana-check close
```

The check intercepts the medicine data request and blocks external requests. It covers unavailable-price display, price sorting, comparison, and empty search results. Stop the fixture server afterward. A complete site build also requires the linked ORIZ shell's built outputs.

License: MIT.

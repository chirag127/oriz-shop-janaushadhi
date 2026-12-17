# oriz-shop-janaushadhi

Unofficial catalog of Jan Aushadhi generic medicines. Client-side search and price compare, plus links to the official Kendra locator. Served at `/shop/janaushadhi/`.

It is not a pharmacy, not official, and not medical advice. There is no cart, checkout, payment or database.

## Data

`site/src/data/meds.csv` is a copy of `meds.csv` from
https://github.com/chirag127/janaushadhi-ecommerce-astro at commit
581b23d1eb867536c62a4c72fc9b859419cd47be (23 November 2026). 2,439 products. Unchecked and not refreshed. The original repo is MIT licensed; the data is a published government product list.

## Build

```
cd site
pnpm install
pnpm build   # output in site/out
```

License: AGPL-3.0-or-later.

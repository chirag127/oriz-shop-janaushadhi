---
okf_version: "0.3"
title: "oriz-shop-janaushadhi knowledge"
description: "Repository scope, commands, and navigation for oriz-shop-janaushadhi within the ORIZ site family."
license: AGPL-3.0-or-later
---

# oriz-shop-janaushadhi knowledge

Unofficial Jan Aushadhi generic medicine catalog: search and price compare.

## Scope and ownership

- Checkout: `subs/oriz-shop/subs/oriz-shop-janaushadhi` inside `oriz-site`.
- This repository owns its local source, commands, architecture, decisions, and review lessons. Family policy and routing belong to the [ORIZ umbrella](../../../../../okf/index.md).
- Catalog path: `/shop/janaushadhi/`; declared category: `shop`. Manifest status is catalog metadata, not a fresh deployment check.
- This checkout has no checked-out child repositories declared in its root `.gitmodules`.
- Parent bundle: [oriz-shop](../../../okf/index.md).

## Commands

Commands below are taken from the checked-out package manifests. Run them in the listed directory; deploy and publishing commands are not implied by a build.

### `site`

Source: [site/package.json](../site/package.json).

`pnpm install` installs this package.

| Command | Script |
| --- | --- |
| `pnpm run dev` | `astro dev` |
| `pnpm run build` | `astro build` |
| `pnpm run test` | `node --test tests/` |
| `pnpm run preview` | `astro preview` |

## Local sources

- [README.md](../README.md)
- [oriz.json](../oriz.json)

Package scripts and `.gitmodules` describe this checkout. Older README names and URLs may describe a retired deployment; use the umbrella route table before deploying.

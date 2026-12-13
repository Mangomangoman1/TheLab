# Object Lab

[Explore the live collection](https://thelab-pi.vercel.app/) · [Compare two models](https://thelab-pi.vercel.app/compare/) · [Download the data](https://thelab-pi.vercel.app/collection.json)

Object Lab is a public research library for everyday products. Its first collection follows portable dehumidifiers through certification records, manufacturer specifications and service catalogs.

- **Index** connects 35 models, 16 brands and their verification family to the replacement identifiers reviewed for six machines.
- **Compare** generates a stable URL for each pair of reviewed models, tracks unresolved listings and keeps sources beside the comparison.
- **Investigations** follows a board across brands and looks at a motor number that changes between catalogs.

## Run locally

Use Node.js 24 and npm. The site builds from checked-in data with no API keys or database.

```sh
npm ci
npm run dev
```

Open the local address printed by Astro. Changes to the source normally appear as soon as you save.

## Check a change

```sh
npm run check
npm run build
npm test
```

The Playwright tests serve the built site on port 4332 and use installed Chrome by default. To use bundled Chromium, run `npx playwright install chromium` once, then `PLAYWRIGHT_CHANNEL=chromium npm test`. The checks cover desktop and phone flows, the full model family, all comparison permutations and generated links.

Vercel builds the Astro site on pushes to main. The static output goes to `dist/`. The canonical origin comes from `SITE_URL` or Vercel’s production URL. No private settings are required for the app.

## Research and corrections

- [Family records](src/data/family.json) use the exact related basic model code in the 2025 AHAM list. We standardized brand spacing and capitalization.
- [Reviewed models](src/data/study.json) contain source URLs, historical ratings, conflicting claims and the identifiers for each component. Keep identifiers as strings. A list with multiple numbers represents uncertainty.
- [Catalog logic](src/data/catalog.ts) derives part records, comparisons and links. Check the narratives and homepage after changing a source value.
- [Initial research](research/001-dehumidifiers.md) documents the first three models and the separate catalog-wide count. [Source records](https://thelab-pi.vercel.app/evidence/) include alternate references for historical rating sheets.

The images are AI-generated illustrations. No machines were opened or tested. A common listing cannot confirm interchangeability, original hardware or identical performance.

To report an error, [open an issue](https://github.com/Mangomangoman1/TheLab/issues/new) with the record URL, exact model and a public reference. Please omit personal information and serial numbers.

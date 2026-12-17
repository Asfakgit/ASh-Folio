# Ash Folio

Personal portfolio of Ashfak Ahmmed O, built with React 19, Vite, GSAP and Lenis.

## Scripts

```bash
npm run dev        # local dev server
npm run build      # type-check, then production build to dist/
npm run typecheck  # TypeScript only
npm run lint       # oxlint on src/
npm run preview    # serve the production build
```

## Editing content

All text, projects, case studies, services and skills live in [`src/data/portfolio.ts`](src/data/portfolio.ts).

## Project mockups

`tools/mockups/` holds the HTML source for the app screenshots in `public/mockups/`.
Re-render them with `node tools/mockups/render.mjs [ids...]` (needs Google Chrome).
The `am-*`, `at-*`, `af-login` and `af-ashmaal` images are photos of the real Ash Maal, Ash Trans and Ash Flow apps with made-up data (`at-pages` is a PDF before and after Ash Trans).

## Deploy

Hosted on Firebase Hosting (`firebase.json` serves `dist/`):

```bash
npm run build && firebase deploy
```

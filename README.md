# Tools Network — Web (Astro)

The frontend for **Tools Network**, an AI‑tools directory. Built with **Astro**. It ships
working against a bundled seed dataset (25 categories, 157 tools) so it runs with zero
backend, and can switch to the live [Payload CMS API](../tools-network-cms) by setting one
env var.

## Screens

- **Home** — hero + live search, category tab strip, “Featured this week”, “Trending
  tools” with load‑more.
- **All categories** — index of every category (`/categories`).
- **Tool detail** — `/tools/[slug]` with hero banner, about, key features, similar tools,
  and a real “Visit website ↗” link.
- **Submit a Tool** — `/submit` with auto‑fill, live logo preview, free plan, and
  copyable “Featured on Tools Network” badges.
- Dark/light theme toggle (violet accent), persisted in `localStorage`.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
```

## Data source

The pages load data through `getData()` in `src/data/index.ts`, which **automatically**
chooses its source:

- **`PUBLIC_API_URL` set** → fetches tools + categories from the live Payload REST API at
  build time and normalizes the docs to the app's shape. The submit form POSTs to
  `${PUBLIC_API_URL}/submissions`.
- **unset (default)** → uses the bundled `src/data/tools.json` seed, so the site builds and
  runs with zero backend.

If an API call fails or returns nothing, it falls back to the seed automatically — so a
build never breaks because the CMS is momentarily down.

```bash
# .env — point at your deployed CMS to use live data
PUBLIC_API_URL=https://your-cms.up.railway.app/api
```

Because it's a static build, re-deploy (or rebuild) to pick up new tools added in the CMS.
For always-fresh data you can switch this project to SSR (`output: 'server'`) and move the
`getData()` calls into the request path — the loader is already async.

## Build

```bash
npm run build      # outputs static site to dist/
npm run preview
```

Deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, or Railway static).
Remember to add this origin to the CMS `CORS_ORIGINS`.

## Design tokens

All colors, typography (Space Grotesk + DM Sans), radii, and spacing live in
`src/styles/global.css` as CSS variables, with a `[data-theme="light"]` override — matching
the design handoff exactly.

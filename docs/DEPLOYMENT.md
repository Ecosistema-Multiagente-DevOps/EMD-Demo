# Deployment guide

EMA DevOps is a static single-page application built with Vite. Any host that serves the `dist/` folder with SPA fallbacks works.

## Prerequisites

- Node.js 20+
- pnpm 9+

```bash
pnpm install
pnpm run build
```

Output directory: `dist/`.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `VITE_BASE_PATH` | Public base path (default `/`). Set to `/EMD-Demo/` for GitHub Pages project sites. |

## Vercel

1. Import the GitHub repository in Vercel.
2. Framework preset: **Vite**.
3. Build command: `pnpm run build`
4. Output directory: `dist`
5. `vercel.json` already includes SPA rewrites.

## Netlify

1. Connect the repository.
2. Build command: `pnpm run build`
3. Publish directory: `dist`
4. `netlify.toml` and `public/_redirects` route unknown paths to `index.html`.

## GitHub Pages

1. In repository settings → Pages, source: **GitHub Actions** (or deploy `dist` from `main`).
2. Set `VITE_BASE_PATH=/EMD-Demo/` when building (replace with your repo name):

```bash
VITE_BASE_PATH=/EMD-Demo/ pnpm run build
```

3. Upload `dist` contents or use a workflow that publishes the artifact.

## Post-deploy check

- Open `/` and confirm the home page loads.
- Navigate to `/como-funciona` and refresh (no 404).
- Log in with a demo account from `/login`.
# EMD-Demo (EMA DevOps)

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![CI](https://github.com/Ecosistema-Multiagente-DevOps/EMD-Demo/actions/workflows/ci.yml/badge.svg)](https://github.com/Ecosistema-Multiagente-DevOps/EMD-Demo/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-Proprietary-red)](LICENSE)

Web demo of **EMA DevOps**: a multi-agent advisory experience for *Empresas Muy Pequeñas* (very small businesses) to assess DevOps practices across eight lifecycle phases, view diagnostics, improvement plans, technology stack choices, and AI-assisted guidance (demo data, client-side only).

## Features (current scope)

- Public marketing pages: home, about, how it works, pricing, contact, license, site map.
- Authentication flows (register, login, password recovery) with local persistence.
- Organization workspace: characterization wizard, diagnosis charts, advisory chat, improvement plan, stack voting, history, team management.
- System admin: users, knowledge base documents, RAG settings panel.
- Demo accounts on the login screen for quick exploration.

## Architecture

| Area | Path | Responsibility |
|------|------|----------------|
| Mock data | `src/mock/` | EMA-CAR instrument (`instrument.ts`), seed DB, demo login accounts |
| Domain | `src/domain/` | Phase metadata, scoring, levels |
| Store | `src/store/` | Global state, types, localStorage persistence |
| Routing | `src/routing/` | History-based SPA router |
| Services | `src/services/` | Agent chat UI logic |
| UI | `src/components/`, `src/pages/` | Layouts, visuals, screens |

## Tech stack

- React 19, TypeScript, Vite 8, Tailwind CSS v4
- Vitest + React Testing Library (unit/integration)
- Playwright (E2E)
- ESLint 9, oxfmt

## Getting started

```bash
pnpm install
pnpm dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Development server |
| `pnpm build` | Production build to `dist/` |
| `pnpm preview` | Serve production build locally |
| `pnpm typecheck` | TypeScript validation |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | E2E tests (build + preview) |
| `pnpm validate` | typecheck + lint + test + build |

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel, Netlify, and GitHub Pages.

## License

Proprietary — all rights reserved. See [LICENSE](LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
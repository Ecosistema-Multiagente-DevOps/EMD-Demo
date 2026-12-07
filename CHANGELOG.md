# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-06

### Added

- Production-ready project structure with React 19, TypeScript, Vite, and Tailwind CSS v4.
- Centralized demo data under `src/mock/` (instrument EMA-CAR, seed database, demo accounts).
- Unit tests (Vitest, Testing Library), E2E tests (Playwright), ESLint, and GitHub Actions CI.
- Deployment configuration for Vercel, Netlify, and static hosting (SPA fallbacks).
- Documentation: README, deployment guide, and proprietary license.

### Changed

- Internal architecture reorganized into `domain/`, `store/`, `routing/`, `services/`, and `utils/` without altering UI or behavior.
- Vite configuration simplified for standalone deployment (removed Figma Make tooling).

[1.0.0]: https://github.com/Ecosistema-Multiagente-DevOps/EMD-Demo/releases/tag/v1.0.0
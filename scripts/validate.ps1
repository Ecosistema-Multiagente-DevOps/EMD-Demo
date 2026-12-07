# Local validation (same steps as CI)
$ErrorActionPreference = "Stop"
pnpm install
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm exec playwright install chromium
pnpm run test:e2e
Write-Host "All checks passed."
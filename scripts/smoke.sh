#!/usr/bin/env bash
# [spine] Acceptance gate: production build + Playwright smoke suite.
# Usage: ./scripts/smoke.sh   (or `pnpm smoke` if a server is already built+running)
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm exec playwright install chromium >/dev/null
pnpm build
pnpm exec playwright test e2e/smoke.spec.ts

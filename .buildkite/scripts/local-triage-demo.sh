#!/usr/bin/env bash
set -euo pipefail

: "${MOMENTIC_API_KEY:?MOMENTIC_API_KEY must be set in Buildkite secrets or the agent environment}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
RESULTS_DIR="test-results/triage-demo"

cd "$ROOT_DIR"

npm ci
npx qa install web

cd web

npx qa web install-browsers chromium
npx qa web run autoheal-test-authorship-demo.test.yaml \
  --output-dir "$RESULTS_DIR"

npx qa web ai triage "$RESULTS_DIR" \
  --timeout-minutes "${MOMENTIC_TRIAGE_TIMEOUT_MINUTES:-10}"

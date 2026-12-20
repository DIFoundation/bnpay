#!/usr/bin/env bash
set -euo pipefail
printf 'Node: '; node --version
printf 'pnpm: '; pnpm --version
printf 'Git: '; git --version
if command -v forge >/dev/null; then
  printf 'Foundry: '; forge --version
else
  echo 'Foundry: not installed (required for contracts/zama)'
fi
if command -v cast >/dev/null; then
  printf 'Cast: '; cast --version
fi

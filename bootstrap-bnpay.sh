#!/usr/bin/env bash
set -Eeuo pipefail

# Run this script from inside the empty BNPay project folder.
ROOT="$(pwd)"
PROJECT_NAME="$(basename "$ROOT")"

if [[ -f "$ROOT/package.json" || -d "$ROOT/apps" || -d "$ROOT/contracts/zama" ]]; then
  echo "Refusing to overwrite an existing project structure in: $ROOT"
  echo "If this is not an empty folder, inspect it and merge manually."
  exit 1
fi

command -v git >/dev/null || { echo "Git is required. Install it first."; exit 1; }
command -v node >/dev/null || { echo "Node.js 22+ is required. Install it first."; exit 1; }
command -v pnpm >/dev/null || { echo "pnpm is required. Install with: npm install --global pnpm"; exit 1; }

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if (( NODE_MAJOR < 22 )); then
  echo "Node.js 22 or newer is required by the current Anoma App SDK. Found: $(node -v)"
  exit 1
fi

echo "==> Creating BNPay workspace in $ROOT"

mkdir -p apps packages/{config,shared,wallet,anoma} contracts docs scripts

cat > pnpm-workspace.yaml <<'YAML'
packages:
  - "apps/*"
  - "packages/*"
YAML

cat > package.json <<'JSON'
{
  "name": "bnpay",
  "version": "0.1.0",
  "private": true,
  "packageManager": "pnpm@10.0.0",
  "scripts": {
    "dev": "pnpm --filter @bnpay/web dev",
    "build": "pnpm --filter @bnpay/web build",
    "lint": "pnpm --filter @bnpay/web lint",
    "typecheck": "pnpm --filter @bnpay/web typecheck",
    "check": "pnpm lint && pnpm typecheck && pnpm build",
    "contracts:build": "forge build --root contracts/zama",
    "contracts:test": "forge test --root contracts/zama -vvv",
    "contracts:fmt": "forge fmt --root contracts/zama"
  },
  "devDependencies": {
    "turbo": "^2.5.0",
    "typescript": "^5.8.0"
  }
}
JSON

cat > turbo.json <<'JSON'
{
  "$schema": "https://turborepo.com/schema.json",
  "tasks": {
    "dev": { "cache": false, "persistent": true },
    "build": { "dependsOn": ["^build"], "outputs": [".next/**", "!.next/cache/**"] },
    "lint": { "dependsOn": ["^lint"] },
    "typecheck": { "dependsOn": ["^typecheck"] }
  }
}
JSON

cat > .gitignore <<'TXT'
node_modules/
.pnpm-store/
.turbo/
.next/
out/
dist/
build/
coverage/
.env
.env.*
!.env.example
!.env.*.example
.DS_Store
*.log
contracts/zama/cache/
contracts/zama/out/
contracts/zama/broadcast/
contracts/zama/.env
contracts/zama/lib/
TXT

cat > .npmrc <<'TXT'
strict-peer-dependencies=false
auto-install-peers=true
TXT

cat > .env.example <<'ENV'
# Web app
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BNB_TESTNET_CHAIN_ID=97
NEXT_PUBLIC_BNB_TESTNET_RPC_URL=
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=

# AnomaPay — use official BNB Chain endpoints from current Anoma documentation
ANOMA_BACKEND_URL=
ANOMA_INDEXER_URL=
ANOMA_ENVIO_URL=

# Zama / deployment — never commit real secrets
BNB_TESTNET_RPC_URL=
DEPLOYER_PRIVATE_KEY=
ZAMA_API_KEY=
ENV

cat > README.md <<'MD'
# BNPay

A self-custodial, onchain finance application with user-selectable public and private payment flows.

## Workspace

- `apps/web` — Next.js web application
- `packages/wallet` — wallet-provider abstraction (external + embedded provider adapters)
- `packages/anoma` — AnomaPay integration boundary
- `packages/config` — shared app/network configuration
- `packages/shared` — shared types and utilities
- `contracts/zama` — official Zama FHEVM Foundry starter
- `docs` — product, architecture, integration and delivery documentation

## Requirements

- Node.js 22+
- pnpm
- Git
- Foundry (`forge` and `cast`) for Zama contract development

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build

# Zama contracts
forge build --root contracts/zama
forge test --root contracts/zama -vvv
```

See `docs/INTEGRATION_SPIKES.md` before treating either privacy integration as complete.
MD

# Generate the Next.js application using the official scaffolder.
pnpm dlx create-next-app@latest apps/web --yes --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm

node <<'NODE'
const fs = require("node:fs");
const p = "apps/web/package.json";
const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
pkg.name = "@bnpay/web";
pkg.scripts = {
  ...pkg.scripts,
  typecheck: "tsc --noEmit"
};
fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "\n");
NODE

# Install the documented Anoma SDK and the common EVM wallet/data primitives.
pnpm --filter @bnpay/web add @anomaorg/anoma-app-sdk wagmi viem @tanstack/react-query zod

# Create lightweight internal workspace packages.
for name in config shared wallet anoma; do
  mkdir -p "packages/$name/src"
  cat > "packages/$name/package.json" <<JSON
{
  "name": "@bnpay/$name",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  }
}
JSON
  cat > "packages/$name/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "declaration": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
JSON
  printf 'export {};\n' > "packages/$name/src/index.ts"
done

cat > packages/wallet/src/types.ts <<'TS'
export type WalletKind = "external" | "embedded";

export interface WalletAccount {
  address: `0x${string}`;
  chainId: number;
  kind: WalletKind;
}

export interface WalletAdapter {
  readonly kind: WalletKind;
  connect(): Promise<WalletAccount>;
  disconnect(): Promise<void>;
  getAccount(): Promise<WalletAccount | null>;
  signMessage(message: string): Promise<`0x${string}`>;
}
TS

cat > packages/wallet/src/index.ts <<'TS'
export * from "./types";
TS

cat > packages/config/src/index.ts <<'TS'
export const bnbTestnet = {
  chainId: 97,
  name: "BNB Smart Chain Testnet",
  // Set the RPC URL via environment configuration; do not hard-code a provider key.
} as const;
TS

cat > packages/anoma/src/index.ts <<'TS'
/**
 * Anoma integration boundary.
 * Initialize the Anoma WASM SDK only in a browser/client context.
 * Never expose serialized keyrings or private key material to a server.
 */
export type AnomaIntegrationStatus =
  | "not_configured"
  | "configured"
  | "ready"
  | "error";
TS

cat > docs/INTEGRATION_SPIKES.md <<'MD'
# BNPay Integration Spikes

These are verification tasks, not completed integrations. Update each status only after recording reproducible evidence.

## A. AnomaPay

- [ ] Confirm the current `@anomaorg/anoma-app-sdk` package installs under Node.js 22+ and this pnpm workspace.
- [ ] Initialize `initWasm()` exactly once in a browser-only lifecycle.
- [ ] Confirm BNB Smart Chain is present in the SDK supported-chain list.
- [ ] Obtain/confirm access to the Anoma transfer backend, indexer and Envio GraphQL endpoint.
- [ ] Generate and restore a test keyring without sending key material to any server.
- [ ] Generate, encode, decode and validate a Pay Address.
- [ ] Complete a testnet deposit, shielded transfer and withdrawal using test assets.
- [ ] Record transaction IDs, SDK version, network and observed failure modes.

Important: the official Anoma simple-app guide says backend, indexer and Envio endpoint access is required. SDK installation alone is not an end-to-end integration.

## B. Zama FHEVM on BNB Smart Chain Testnet

- [ ] Run `forge soldeer install` inside `contracts/zama`.
- [ ] Run `forge build` and `forge test -vvv` against the local FHEVM mock environment.
- [ ] Read the current BSC testnet protocol addresses and SDK preset from official Zama docs.
- [ ] Confirm BNB testnet RPC and chain ID 97.
- [ ] Deploy the starter contract to BSC testnet using a dedicated test wallet.
- [ ] Integrate the Zama SDK input-encryption and authorized-decryption flow in the web app.
- [ ] Demonstrate at least one genuine encrypted computation, not merely encrypted storage.
- [ ] Record deployed address, transaction, compiler/tool versions and demo steps.

Important: the official Foundry template warns that its local FHEVM mock tests must not be pointed at a live testnet. Deploy with the deployment script and interact with the live deployment through the Zama SDK.

## C. Wallet architecture

- [ ] External wallet adapter: connect, chain switch, account change and disconnect.
- [ ] Embedded wallet provider: select provider only after reviewing key ownership, export/recovery, passkey support, custody/MPC model, fees and geographic availability.
- [ ] Confirm both adapters expose the same application-level `WalletAdapter` interface.
- [ ] Do not claim an embedded wallet is self-custodial until its key-control and recovery model has been verified.

## Exit criteria

An integration is `verified` only when a reproducible end-to-end flow works on the intended network and its evidence is added to `docs/STATUS.md`.
MD

cat > docs/STATUS.md <<'MD'
# BNPay Status

Last updated: bootstrap baseline

| Workstream | Status | Evidence / next action |
|---|---|---|
| Monorepo scaffold | In progress until local install passes | Run `pnpm install`, lint, typecheck and build |
| Anoma SDK dependency | Pending local verification | Check install and client-only WASM initialization |
| Anoma backend access | Blocked / unknown | Confirm backend, indexer and Envio credentials/endpoints |
| Zama Foundry template | Cloned by bootstrap script | Run `forge soldeer install`, build and local tests |
| Zama BNB testnet deployment | Not started | Verify current official addresses and RPC |
| External wallet adapter | Not started | Implement against shared WalletAdapter interface |
| Embedded wallet provider | Decision pending | Compare custody, recovery and passkey models |
| End-to-end privacy flows | Not started | Complete Anoma and Zama integration spikes |
MD

cat > docs/ARCHITECTURE_NOTES.md <<'MD'
# Architecture Notes

## Boundaries

- Anoma is the shielded payment rail for private transfers, shielded balances and deposit/withdrawal.
- Zama FHEVM is a separate confidential-computation rail for encrypted financial rules/values on BNB Smart Chain testnet.
- These are not interchangeable privacy mechanisms. Do not route one feature through both unless there is a documented reason.
- Public transfers remain conventional EVM token transfers.
- Notifications, indexing, user preferences and delivery scheduling may use off-chain services; settlement and authorization rules remain onchain where required.

## Wallet abstraction

The app consumes a `WalletAdapter`, not a provider-specific SDK directly. External and embedded adapters must share the same interface. Anoma keyring material is separate from the EVM wallet connection and must be protected independently.

## FHE rule

Do not use FHE as a label for encrypted database fields. A Zama feature must perform an actual computation over encrypted input/state and demonstrate the resulting authorization or decision without exposing the protected value.
MD

cat > docs/SECURITY_BASELINE.md <<'MD'
# Security Baseline

- Never commit `.env`, private keys, seed phrases, serialized Anoma keyrings or API secrets.
- Use a dedicated low-value test wallet for testnet deployments.
- Keep Anoma keyring operations client-side; do not send secret key material to application servers.
- Treat QR codes, payment links and payment requests as untrusted input; show recipient and amount confirmation before signing.
- Never let an AI agent or backend sign or submit a user payment without explicit user authorization.
- Validate chain ID, token address, decimals, amount bounds and recipient before transaction construction.
- Use separate public/private UI states and explain metadata that remains public.
- Add tests for replay, duplicate payment requests, unauthorized withdrawals, spending-limit boundaries and stale schedules.
- Complete an independent security review before any mainnet deployment.
MD

# Clone the official Zama Foundry template into the monorepo, removing its nested Git metadata.
git clone --depth 1 https://github.com/zama-ai/fhevm-foundry-template.git contracts/zama
rm -rf contracts/zama/.git
cp -n .env.example contracts/zama/.env.example 2>/dev/null || true

cat > contracts/README.md <<'MD'
# Contracts

`zama/` is the official Zama FHEVM Foundry starter cloned during bootstrap. Read its README before changing its toolchain. Its local tests use an FHEVM mock; live BNB testnet interaction must use the Zama SDK.
MD

cat > scripts/check-prerequisites.sh <<'SH'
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
SH
chmod +x scripts/check-prerequisites.sh

cat > .env.example <<'ENV'
# Copy to .env.local for the Next.js app. Never commit real values.
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BNB_TESTNET_CHAIN_ID=97
NEXT_PUBLIC_BNB_TESTNET_RPC_URL=
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=

ANOMA_BACKEND_URL=
ANOMA_INDEXER_URL=
ANOMA_ENVIO_URL=

BNB_TESTNET_RPC_URL=
DEPLOYER_PRIVATE_KEY=
ZAMA_API_KEY=
ENV

pnpm install

echo
git init

echo "==> BNPay scaffold created and Git repository initialized."
echo "Next:"
echo "  1. Run: ./scripts/check-prerequisites.sh"
echo "  2. Run: pnpm dev"
echo "  3. Read: docs/INTEGRATION_SPIKES.md"
echo "  4. Configure local secrets in .env.local (never commit it)."
echo
echo "Zama starter: contracts/zama"
echo "Anoma SDK: installed in apps/web; end-to-end access still needs backend/indexer/Envio endpoints."

# @bnpay/web

Next.js 16 web application for BNPay — self-custodial payments on BNB Smart Chain Testnet with optional confidential (Zama FHE) and shielded (Anoma) flows.

## Commands

```bash
pnpm dev        # dev server
pnpm build      # production build
pnpm lint       # eslint
pnpm typecheck  # tsc --noEmit
```

## Environment

Copy `.env.example` at the repo root to `.env.local`. Key variables:

- `NEXT_PUBLIC_BNB_TESTNET_RPC_URL` — BSC testnet RPC (optional override)
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` — WalletConnect project ID
- `ANOMA_BACKEND_URL`, `ANOMA_INDEXER_URL`, `ANOMA_ENVIO_URL` — Anoma service endpoints (not yet required by the app)

## Routes

- `/dashboard` — overview (currently uses mock data)
- `/payments` — confidential cUSDC transfer (Zama)
- `/receive` — receive details, Anoma Pay Address identity, payment request creation, confidential balance
- `/pay?request=...` — payment request review + pay flow
- `/wallet` — wallet connection, native + confidential balances, shield form
- `/activity`, `/settings` — placeholders
- `/dev/anoma`, `/dev/zama` — integration diagnostics (not indexed)

See `docs/` at the repo root for architecture, status and integration notes.

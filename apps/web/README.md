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

- `NEXT_PUBLIC_BNB_TESTNET_RPC_URL` — BSC testnet RPC (optional override; this is the only env var the app currently reads)
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `ANOMA_BACKEND_URL`, `ANOMA_INDEXER_URL`, `ANOMA_ENVIO_URL` — reserved for future use; Anoma endpoints are currently hardcoded in `packages/anoma` and WalletConnect is not configured (injected connector only)

## Routes

- `/dashboard` — overview with real wallet balances and merged local + onchain activity
- `/payments` — public USDC transfer, confidential cUSDC transfer (Zama), spending guard, shielded transfer (Anoma, BSC mainnet only), payment requests panel
- `/receive` — receive details, Anoma Pay Address identity, payment request creation (onchain via `PaymentRequest` contract), confidential balance
- `/pay?request=...` — payment request review + pay flow (QR scan supported)
- `/wallet` — wallet connection, native + confidential balances, shield form
- `/activity` — full activity history read exclusively from the onchain ActivityRegistry (no local storage) with receipt dialog (`ReceiptDialog`/`ReceiptView`, live tx status, BscScan link)
- `/settings` — wallet connection, privacy card, deployed contract addresses
- `/dev/anoma`, `/dev/zama` — integration diagnostics (not indexed)

See `docs/` at the repo root for architecture, status and integration notes.

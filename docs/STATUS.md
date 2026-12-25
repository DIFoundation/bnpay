# BNPay Status

Last updated: 2026-12-21

| Workstream | Status | Evidence / next action |
|---|---|---|
| Monorepo scaffold | Done | pnpm workspace + Turborepo; `pnpm -r typecheck` and `pnpm -r lint` pass |
| Next.js web app | Done | App Router, dashboard shell, wallet-gated pages under `apps/web` |
| External wallet (EVM) | Done | wagmi + injected connector on BNB testnet (chain 97); connect, disconnect and chain switching in `WalletConnection`; `NativeBalance` reads BNB balance |
| Zama FHE integration | In progress | `@zama-fhe/react-sdk` + `@zama-fhe/sdk` 3.9.2 wired in `apps/web/src/lib/zama.ts`; cUSDCMock and USDCMock verified on BSC testnet. Shield, confidential transfer, balance, and `SpendingGuard` UI (set encrypted limit, checkSpend, verdict decrypt/consume via relayer encryption + `useDecryptValues`) implemented on `/payments`. Live guard interaction not yet evidenced |
| Zama contracts | Done (deployed) | `contracts/zama`: FHECounter (3/3) + `ConfidentialSpendingGuard` deployed to BSC testnet at `0x79d74E8799881524de20cc294744137Db840853f` (tx `0xa8ca00d6...8299`, block 149682637, deployer `0x6Cac...1b67`). 11/11 forge tests pass locally. Settlement binding (B004) still open |
| Payment requests | Done (offchain) | Signed request schema `onchain-finance:payment:v1`; creation + QR + share link; `/pay?request=` verifies signature and locks recipient/amount; QR scan-to-pay via native BarcodeDetector. Offchain signed data, not onchain invoices |
| Transaction activity | Done | `/activity` + dashboard merge device records with onchain `ActivityRegistry` entries (deployed `0x1a5F26cD65Baf462D32236872BDBC0Fa651A21D5`); `eth_getLogs` scanning abandoned due to public RPC limits. Records written best-effort on transfers and guard actions; confidential amounts stored as 0 |
| Anoma integration | In progress (live, mainnet-only) | `packages/anoma` now includes the open Heliax client (`anoma-api.ts`, `transfer.ts`, `balances.ts`) ported from the official example. Pay Address identity + shielded balance/send UI live; gated to BSC mainnet (chain 56) — Anoma config has no testnet. Testnet support requested from AnomaPay |
| Embedded wallet provider | Deferred (V1.0) | External wallet ships first per ADR-001; provider selection still open |
| Activity / settings | Activity done, settings placeholder | Dashboard uses real wallet data (mock files deleted); `/settings` still ComingSoon |
| End-to-end privacy flows | Not started | Requires Anoma backend access and Zama testnet deployment |

## Confirmed configuration

- Chain: BNB Smart Chain Testnet, chain ID 97 (`packages/config`, `apps/web/src/lib/wagmi.ts`)
- Confidential token: cUSDCMock `0xbD875FBC6048461f703691793049Da082CeF9e78` (6 decimals)
- Env vars required: see `.env.example` (RPC URL, WalletConnect project ID, Anoma endpoints, deployer key, Zama API key)

## Blockers

- Anoma backend/indexer are now OPEN (`pay.v2.prod.heliax.app`, `galileo.v2.prod.heliax.app`) — credentials no longer needed. Only mainnet chains enabled (no BSC testnet); testnet support requested from AnomaPay community.
- Zama testnet deployment and live confidential transaction require a funded BSC testnet wallet (`DEPLOYER_PRIVATE_KEY` / connected wallet with testnet BNB + tokens).
- Encrypted spending-limit comparison (ADR-007) not implemented.

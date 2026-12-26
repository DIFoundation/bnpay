# BNPay Status

Last updated: 2026-12-25

| Workstream | Status | Evidence / next action |
|---|---|---|
| Monorepo scaffold | Done | pnpm workspace + Turborepo; `pnpm -r typecheck` and `pnpm -r lint` pass |
| Next.js web app | Done | App Router, dashboard shell, wallet-gated pages under `apps/web` |
| External wallet (EVM) | Done | wagmi + injected connector on BNB testnet (chain 97); connect, disconnect and chain switching in `WalletConnection`; `NativeBalance` reads BNB balance |
| Zama FHE integration | In progress | `@zama-fhe/react-sdk` + `@zama-fhe/sdk` 3.9.2 wired in `apps/web/src/lib/zama.ts`; cUSDCMock and USDCMock verified on BSC testnet. Shield, confidential transfer, balance, and `SpendingGuard` UI (set encrypted limit, checkSpend, verdict decrypt/consume via relayer encryption + `useDecryptValues`) implemented on `/payments`. Live guard interaction not yet evidenced |
| Zama contracts | Done (deployed) | `contracts/zama`: FHECounter (3/3) + `ConfidentialSpendingGuard` deployed to BSC testnet at `0x79d74E8799881524de20cc294744137Db840853f` (tx `0xa8ca00d6...8299`, block 149682637, deployer `0x6Cac...1b67`). 11/11 forge tests pass locally. Settlement binding (B004) still open |
| Payment requests | Done (onchain) | Signed `onchain-finance:payment:v1` schema with optional message; creation + QR + share link; `/pay?request=` verifies signature, shows message, locks recipient/amount, and blocks paid/cancelled links. Dedicated `PaymentRequest` contract `0x87A9...3320` with enum status/tokenKind: `payPublic` settles public requests **atomically** (transferFrom + paid status in one tx — one signature, link inactive immediately); confidential requests close when the requester confirms receipt via `markPaid` (requester-only, or attached payer with a payment tx hash); `createRequest`/`payPublic`/`markPaid` write both parties' activity entries to `ActivityRegistry` in the same tx via trusted `recordFor` — no extra signing transactions. Requests panel on `/payments` with refresh + "Confirm paid" for requesters |
| Transaction activity | Done | `/activity` + dashboard read exclusively from onchain `ActivityRegistry` v9 entries (`0x692050a31F0E5bF3C11f4e1C013AF86C9d4a7575`) — no localStorage, no `eth_getLogs`, all reads via `eth_call`; v9 adds a trusted `requestWriter` (`PaymentRequest`) so request lifecycle writes both parties' entries atomically, plus per-user dense indexing. Records written best-effort on transfers and guard actions; confidential amounts stored as 0. Receipt dialog shows live tx status + registry entries with BscScan link |
| Anoma integration | In progress (live, mainnet-only) | `packages/anoma` now includes the open Heliax client (`anoma-api.ts`, `transfer.ts`, `balances.ts`) ported from the official example. Pay Address identity + shielded balance/send UI live; gated to BSC mainnet (chain 56) — Anoma config has no testnet. Testnet support requested from AnomaPay |
| Embedded wallet provider | Deferred (V1.0) | External wallet ships first per ADR-001; provider selection still open |
| Activity / settings | Done | Dashboard uses real wallet data (mock files deleted); `/activity` lists local + registry entries; `/settings` shows wallet connection, privacy card and deployed contract addresses |
| End-to-end privacy flows | In progress | Anoma shielded balance/send implemented but gated to BSC mainnet (chain 56) — Anoma config has no BSC testnet; Zama live confidential transaction on testnet pending a funded wallet |

## Confirmed configuration

- Chain: BNB Smart Chain Testnet, chain ID 97 (`packages/config`, `apps/web/src/lib/wagmi.ts`)
- Confidential token: cUSDCMock `0xbD875FBC6048461f703691793049Da082CeF9e78` (6 decimals)
- Contracts: `ConfidentialSpendingGuard` `0x79d74E8799881524de20cc294744137Db840853f`, `ActivityRegistry` v9 `0x692050a31F0E5bF3C11f4e1C013AF86C9d4a7575`, `PaymentRequest` `0x87A94A576e001FC44A206c75841551ba72593320` (BSC testnet)
- Env vars required: see `.env.example` (RPC URL, WalletConnect project ID, Anoma endpoints, deployer key, Zama API key)

## Blockers

- Anoma backend/indexer are now OPEN (`pay.v2.prod.heliax.app`, `galileo.v2.prod.heliax.app`) — credentials no longer needed. Only mainnet chains enabled (no BSC testnet); testnet support requested from AnomaPay community.
- Zama testnet deployment and live confidential transaction require a funded BSC testnet wallet (`DEPLOYER_PRIVATE_KEY` / connected wallet with testnet BNB + tokens).
- FHE verdict does not yet gate onchain settlement (ADR-007 comparison works offchain via SpendingGuard UI; contract-side binding is B004, open).

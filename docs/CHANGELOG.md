# Changelog

All notable project changes should be recorded here.

## Unreleased --- 2026-12-20 to 2026-12-21

### Added

-   pnpm/Turborepo monorepo scaffold (`apps/web`, `packages/{wallet,anoma,config,shared}`, `contracts/zama`).
-   Next.js 16 dashboard app: wallet connection, dashboard, payments, receive, pay, wallet, activity and settings routes.
-   External EVM wallet support via wagmi injected connector on BNB Smart Chain Testnet (chain 97), including connect, disconnect and chain switching.
-   Native BNB balance display.
-   Zama FHE integration via `@zama-fhe/react-sdk` / `@zama-fhe/sdk` 3.9.2: confidential cUSDC balance, shield form, and confidential transfer form.
-   Payment request flow: signed `onchain-finance:payment:v1` schema, request creation with QR code and shareable `/pay?request=` link, and recipient review page.
-   Anoma identity proof-of-concept: SDK 2.0.1 WASM init, wallet-signature-derived keyring, Pay Address generation/validation with QR display.
-   Dev diagnostic pages `/dev/anoma` and `/dev/zama`.
-   Payment request signature verification on the `/pay` review page: `verifyPaymentRequest` gates the transfer form and rejects invalid signatures.
-   Public USDCMock transfer form (`PublicTransferForm`) on `/payments` with balance display and insufficient-funds check.
-   Device-local payment history (`lib/transaction-history.ts`) recorded on send; `/activity` page lists payments with live onchain receipt-status polling.
-   Payment request hardening: recipient and fixed amounts are locked on the pay form.
-   QR scan-to-pay on `/pay` using the native `BarcodeDetector` API (unsupported browsers get a fallback message).
-   `ConfidentialSpendingGuard` Solidity contract (`contracts/zama/src/`): per-user encrypted spending limit, homomorphic `amount <= limit` verdict stored as `ebool`, owner-only verdict consumption with replay protection. 8/8 Foundry tests pass against the local FHEVM mock.
-   Privacy-mode explanation UI: dashboard privacy card and `/payments` explainer describing public, confidential (Zama) and shielded (Anoma) modes with honest disclosures.
-   `ConfidentialSpendingGuard` deployed to BSC testnet: `0x79d74E8799881524de20cc294744137Db840853f` (tx `0xa8ca00d6...8299`).
-   `SpendingGuard` UI on `/payments`: set encrypted spending limit and check payment amounts via Zama relayer encryption (`useEncrypt`), view recent verdicts, decrypt allow/deny results (`useDecryptValues`), and consume verdicts.
-   Anoma logic extracted into `packages/anoma` (`@bnpay/anoma` workspace package): `initializeAnomaSdk` + `deriveAnomaIdentity`; `AnomaIdentity` component now consumes the package.
-   `ShieldedReceiveCard` on `/receive`: Pay Address sharing explainer with honest pending-credentials status.
-   `ActivityRegistry` contract v4 deployed to BSC testnet (`0xdE2543...930C7b`): per-user onchain activity log (`record`, `recordPair`, `getActivity`, `activityCount`); `recordPair` writes entries for both sender and recipient so receivers see incoming payments; confidential entries store amount=0. App records public/confidential transfers and spending-guard actions best-effort; `/activity` and dashboard now read registry entries via `eth_call` (no `eth_getLogs`).
-   Onchain-only activity (2026-12-25): all localStorage removed — `lib/transaction-history.ts` deleted; `/activity`, dashboard and receipts read exclusively from `ActivityRegistry` v6 via `eth_call`; `ReceiptView` now shows live onchain transaction status (confirmed/reverted/pending).
-   Anoma chain gate is env-configurable via `NEXT_PUBLIC_ANOMA_CHAIN_ID` (default 56); shielded transfer UI no longer hardcodes BSC mainnet.
-   ADR-010: FHE spending verdict enforcement is demonstrative for V0.5 (advisory check + single-use onchain verdict); settlement binding deferred to V1.0.
-   Smoke test script `pnpm smoke` (`apps/web/scripts/smoke.mjs`): verifies RPC, deployed contracts, token metadata/balances, registry + payment-request reads, SpendingGuard reads, and Anoma backend/indexer reachability; `--write` records a test registry entry (needs `SMOKE_PRIVATE_KEY`).
-   `ActivityRegistry` v7 deployed to BSC testnet (`0xA48c69773a797bE0a799237f2389ebf42551EF20`, tx `0x8def8287...db11`): secure request lifecycle — `setRequestStatus` is requester-only cancel while pending; new `markPaid(requestId, paymentTx)` restricted to requester or attached payer, records `paidBy` + payment tx hash for verification; per-user dense activity indexing fix (interleaved writers no longer produce empty entries). 14/14 ActivityRegistry forge tests pass; request form now surfaces onchain-recording status, `/pay` auto-marks paid only after transfer confirmation, manual "Mark as paid" button removed, requests panel has refresh.
-   Contract split + atomic request payments (2026-12-25): payment-request logic extracted into dedicated `PaymentRequest` (`0x87A94A576e001FC44A206c75841551ba72593320`, tx `0x9d3252e8...a264`) with enum `RequestStatus`/`TokenKind`. New `payPublic(requestId, token, amount)` settles public requests atomically — `transferFrom` to requester + PAID status + both parties' activity entries in ONE transaction (payer signs once after a one-time approve; link goes inactive immediately). `markPaid` is now requester-confirm (tx hash optional) or attached-payer-with-tx-hash, so a payer can never fake "paid"; confidential requests close when the requester confirms receipt. `ActivityRegistry` v9 (`0x692050a31F0E5bF3C11f4e1C013AF86C9d4a7575`, tx `0x50fb81cf...20a7`) adds owner-managed `requestWriter` + `recordFor` so `PaymentRequest` logs activity for both sides in the same tx — the app no longer sends separate record/attach transactions. Request schema gains optional `message` (≤280 chars, included in the signed payload); confidential amounts are never stored onchain; `/pay` blocks paid/cancelled links and shows the message; requests panel adds "Confirm paid" for requesters. 38/38 forge tests pass; `pnpm smoke` verifies the contract link.

### Verified

-   `pnpm -r typecheck` and `pnpm -r lint` pass.
-   `forge build` and `forge test` pass in `contracts/zama` (3/3 FHECounter tests against the local FHEVM mock).

### Known gaps

-   Anoma shielded transfers are implemented but gated to BSC mainnet (chain 56); Anoma's config has no BSC testnet support yet (requested from AnomaPay).
-   Zama contracts are deployed to BSC testnet, but no live confidential transaction has been recorded yet — requires a funded testnet wallet.
-   FHE spending verdict is evaluated offchain in the UI; it does not yet gate onchain settlement (B004 open).
-   Embedded wallet provider deferred to V1.0 (ADR-001).

## \[0.1.0\] --- 2026-12-19

### Added

-   Initial product requirements baseline.
-   Initial architecture and protocol separation.
-   Version allocation from V0.1 to V2.0.
-   Initial task tracker and milestone plan.
-   Smart contract, privacy/security, test and release documentation.
-   Decision records for wallet model, hybrid privacy and AnomaPay +
    Zama tracks.

### Pending validation

-   Embedded wallet provider.
-   Exact Anoma and Zama SDK versions and deployment configuration.
-   FHE authorization-to-settlement binding.
-   Payment request storage model.
-   Payment-request lifecycle: onchain pending/paid/cancelled status via `ActivityRegistry.setRequestStatus`; auto-marks paid on successful transfer; cancel button on `/receive`; status badge on `/pay`.
-   Receipt view: `ReceiptDialog` popup from activity rows (no standalone `/receipt` route); resolves device + registry records; BscScan opens in new tab.
-   Anoma identity restore guidance added to `/receive` copy.
-   AnomaPay unblocked: Heliax backend/indexer opened (`pay.v2.prod.heliax.app`, `galileo.v2.prod.heliax.app`). Ported official balance/transfer client into `packages/anoma`; added shielded balance decryption + send form gated to BSC mainnet (chain 56) with real-funds warnings. BSC testnet not yet supported by Anoma config.
-   `ActivityRegistry` v6 (`0xc88229...a604`): onchain payment-request records — `createRequest` stores the full signed payload + amount/tokenKind/expiry; `attachPayer` links payers; `getUserRequests`/`getPayerRequests`/`getRequest` power a fully onchain requests panel (localStorage removed). Request form now shows recipient address + public/confidential token selector; `/pay` renders the matching transfer form and auto-marks paid.

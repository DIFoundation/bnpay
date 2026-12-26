# BNPay Implementation Plan — First Version (V0.5 MVP)

**Goal:** Hackathon MVP per `docs/ROADMAP.md` — public payments, payment
requests, Anoma private payments, Zama confidential logic — delivered one
step at a time, in dependency order. No parallel workstreams.

**Rule:** Finish a step (code + verification + doc update) before starting
the next. Update `docs/STATUS.md`, `docs/TASK_TRACKER.md` and
`docs/CHANGELOG.md` at the end of every step.

---

## Phase 0 — Close V0.1 technical proof (target: Dec 22)

### Step 0.1 — Anoma service access decision — DONE 2026-12-21
- Result: **blocked pending Heliax credentials** (ADR-009). Documented
  `anoma.money` hosts don't resolve; real hosts are `pay.prod.heliax.app` /
  `galileo.prod.heliax.app` and need auth; published SDK 2.0.1 lacks the
  API client classes entirely.
- **Decision recorded:** keep Pay Address identity; descope Anoma
  deposit/transfer/withdraw from MVP unless credentials arrive before
  Milestone B (Dec 29).
- **Gate:** PASSED as a decision — Anoma transfers are descoped; Phase 2
  is conditional on credentials arriving.
- **Update 2026-12-22:** Heliax endpoints opened without credentials
  (`pay.v2.prod.heliax.app`, `galileo.v2.prod.heliax.app`); official
  client ported into `packages/anoma`. Phase 2 partially executed —
  shielded balance + transfer implemented, gated to BSC mainnet (chain
  56) since Anoma has no BSC testnet config.

### Step 0.2 — Zama testnet evidence — PARTIAL 2026-12-21
- Done without keys: verified on live BSC testnet via public RPC —
  cUSDCMock `0xbD875FBC6048461f703691793049Da082CeF9e78` and public
  USDCMock `0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC` both deployed,
  `symbol()`/`decimals()` return expected values (6 decimals).
- Remaining (needs funded testnet wallet): live shield + confidential
  transfer between two test wallets, or deploy `contracts/zama` starter.
- **Gate:** still open — needs `DEPLOYER_PRIVATE_KEY` or a connected
  wallet with BSC testnet BNB + USDCMock.

### Step 0.3 — V0.1 exit review — DONE 2026-12-21
- Anoma: proof path exists locally (keyring + Pay Address); transfers
  were blocked on Heliax credentials at the time → documented deferral
  (ADR-009). Superseded 2026-12-22: endpoints opened, transfer
  implemented (mainnet-only).
- Zama: SDK integration built; live-tx evidence pending funded wallet.
- Both tracks have either a working proof path or a documented deferral;
  no unresolved blocker makes V0.5 impossible → V0.1 exit criteria met
  with noted caveats. STATUS/TASK_TRACKER updated.

---

## Phase 1 — Milestone A: Payment foundation (Dec 23–28)

### Step 1.1 — Public token transfer — DONE 2026-12-21
- `PublicTransferForm` added to `/payments`: ERC-20 `transfer` on public
  USDCMock `0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC` (address verified
  live on BSC testnet). Balance display + insufficient-funds check +
  receipt confirmation status.
- **Accept:** code complete, `pnpm check` green; live testnet tx still
  pending a funded wallet (shared blocker).

### Step 1.2 — Transaction activity (real data) — DONE 2026-12-21, revised 2026-12-25
- Original: `lib/transaction-history.ts` localStorage records per
  connected address; both transfer forms record on submit.
- `/activity` page (`ActivityList`): lists records, polls
  `getTransactionReceipt` every 10s for pending items, shows
  confirmed/failed.
- **Revision 2026-12-25:** localStorage removed entirely — activity is
  read exclusively from onchain `ActivityRegistry` (v8) via `eth_call`
  (no `eth_getLogs`, no device storage). `transaction-history.ts`
  deleted; `ReceiptView` now shows live onchain tx status.
  Payment requests live in a dedicated `PaymentRequest` contract
  (enum status/tokenKind) linked to the registry via activity entries.
- **Accept:** implemented + green; manual verification pending wallet.

### Step 1.3 — Payment request hardening — DONE 2026-12-21
- Recipient locked always; amount locked when the request specifies one
  (`amountLocked` prop on `ConfidentialTransferForm`).

### Step 1.4 — QR scan — DONE 2026-12-21
- `QrScanner` on `/pay` (shown when no `request` param): native
  `BarcodeDetector`, camera permission flow, unsupported-browser fallback.
  No new dependency.

### Step 1.5 — Milestone A gate — DONE 2026-12-21 (code)
- `pnpm check` green (typecheck, lint, build).
- Manual testnet run pending funded wallet — same blocker as Step 0.2.
- Docs updated (STATUS, TASK_TRACKER, CHANGELOG).

---

## Phase 2 — Milestone B: Anoma private payments (Dec 29–Jan 3)

*Condition resolved 2026-12-22: Heliax endpoints are open and the client
is ported into `packages/anoma`. Remaining scope: shielded deposit /
withdrawal, private activity view, and BSC testnet support (currently
mainnet-only, chain 56).*

### Step 2.1 — Move Anoma logic into `packages/anoma` — DONE
- Extract SDK init, keyring derivation, Pay Address helpers from
  `anoma-identity.tsx` into the package; keep WASM client-only.
- **Accept:** component imports from package; typecheck/lint green.
- Done: `packages/anoma` exports `initializeAnomaSdk`,
  `deriveAnomaIdentity`, `getAnomaBalances`, `sendTransfer` and the
  Heliax API client (`anoma-api.ts`, `transfer.ts`, `balances.ts`).

### Step 2.2 — Private balance view — DONE (implemented)
- Shielded balance for the derived keyring via Anoma SDK/indexer.
- **Accept:** balance renders for a funded test keyring, or honest empty
  state.
- Done: `getAnomaBalances` fetches + decrypts resources client-side;
  funded-keyring evidence still pending (mainnet-only gate).

### Step 2.3 — Shielded deposit → transfer → withdrawal
- Implement in order, each with its own testnet tx evidence.
- **Accept:** one full round-trip recorded in STATUS.md.

### Step 2.4 — Private activity view
- Authorized (own-keyring) activity list; never index private data publicly.
- **Accept:** only own shielded txs shown; no leakage in logs/analytics.

---

## Phase 3 — Milestone C: Zama confidential logic (Jan 4–8)

### Step 3.1 — Confidential token integration check — PENDING WALLET
- Confirm cUSDCMock wrapper + relayer flow works end-to-end on testnet
  (builds on Step 0.2 evidence). Needs funded wallet — user testing manually.

### Step 3.2 — Encrypted spending limit contract — DONE LOCALLY 2026-12-21
- `ConfidentialSpendingGuard.sol` authored: per-user `euint128` limit via
  `setSpendingLimit`, `checkSpend` computes `amount <= limit` homomorphically
  and stores an `ebool` verdict with owner/nonce/consumed metadata.
- 8/8 Foundry tests pass vs local FHEVM mock (below/equal/above limit,
  per-user limits, unauthorized consume, replay, unknown verdict, nonces).
- Honest limitation documented in contract + tests: the mock cannot assert
  decryption ACL (host-enforced); settlement binding (B004) remains open —
  `consumeVerdict` gives onchain single-use authorization, actual token
  movement binding needs the coprocessor/ZK path or app-level enforcement.
- **Gate:** PASSED — deployed to BSC testnet 2026-12-21 at
  `0x79d74E8799881524de20cc294744137Db840853f`
  (tx `0xa8ca00d630703e9027add721e2e3e6595fb97766bd011f431963e63ef4568299`).
  Note: `forge create` requires `--broadcast`; publicnode RPC txpool was
  full, binance seed RPC worked.

### Step 3.3 — Encrypted payment amount + FHE comparison — DONE LOCALLY
- Covered by `checkSpend` (encrypted amount input via `externalEuint128` +
  input proof, encrypted comparison, encrypted verdict output).
- Both allow and reject paths tested locally. Deployed to BSC testnet
  2026-12-21; live demonstration pending a funded testnet wallet.

### Step 3.4 — Authorized decryption flow — DONE 2026-12-21
- Contract grants decrypt ACL to verdict owner + contract via `FHE.allow`.
- `VerdictRow` in `SpendingGuard` decrypts the `ebool` verdict via
  `useDecryptValues` (owner credentials) and shows ALLOWED/DENIED;
  `consumeVerdict` callable by owner only.
- Live decryption on testnet pending user verification run.

### Step 3.5 — Privacy-mode explanation — DONE 2026-12-21
- Dashboard `PrivacyCard` rewritten: three modes (public / confidential /
  shielded) with availability status and honest per-mode disclosures.
- `/payments` page gained a "How privacy works" explainer incl. the
  no-silent-fallback rule (ADR-002).

---

## Phase 4 — Stabilization & submission (Jan 9–15)

### Step 4.1 — Error/loading/retry pass (T122)
### Step 4.2 — Responsive + accessibility pass (T123)
### Step 4.3 — Privacy leakage review of events/logs/analytics (T121)
### Step 4.4 — E2E tests on testnet flows (T124)
### Step 4.5 — Deploy app + verify (T125); write setup docs (T126)
### Step 4.6 — Demo script, recording, X post, HackQuest submission (T127–128)

---

## Standing rules

- One step at a time; a step is done only when verified on testnet (or the
  deferral is documented).
- Every step ends with STATUS.md / TASK_TRACKER.md / CHANGELOG.md updates.
- `pnpm check` must stay green; don't start the next step on a red build.
- Scope guard: new features need product-owner approval per ROADMAP.md.
- Secrets stay in `.env.local`; never commit keys.

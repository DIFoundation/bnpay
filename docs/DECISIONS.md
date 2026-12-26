# Architecture Decision Records

## ADR-001 --- Support embedded and external wallets

**Status:** Accepted direction; provider selection pending\
**Decision:** Product supports both embedded self-custodial wallet
onboarding and external EVM wallets.\
**Reason:** Reduce onboarding friction without excluding experienced
wallet users.\
**Constraint:** Embedded provider must have a clear self-custody and
recovery model.\
**Next action:** Evaluate provider compatibility during V0.1.\
**Fallback:** External wallet support ships first; embedded wallet is
V1.0.

## ADR-002 --- Hybrid privacy model

**Status:** Accepted\
**Decision:** Support public payments and Anoma shielded payments, with
Zama confidential computation as a separate capability.\
**Reason:** Different users and use cases require different
transparency/privacy trade-offs.\
**Constraint:** No silent public fallback and no generic claim that all
activity is private.

## ADR-003 --- Hackathon tracks: AnomaPay and Zama

**Status:** Accepted\
**Decision:** Integrate AnomaPay for shielded payments and Zama for
FHE-based confidential finance.\
**Reason:** Complementary privacy models provide a coherent product
story.\
**Constraint:** Each integration must be genuine and demonstrable.

## ADR-004 --- BNB Chain first

**Status:** Accepted\
**Decision:** BNB Smart Chain testnet is the initial target.\
**Reason:** Aligns with the selected hackathon tracks.\
**Constraint:** Mainnet readiness is not implied by testnet success.

## ADR-005 --- Modular monolith

**Status:** Accepted\
**Decision:** One Next.js application with modular feature packages and
isolated protocol adapters.\
**Reason:** Reduces integration overhead and suits the delivery window.

## ADR-006 --- Lending deferred

**Status:** Accepted\
**Decision:** P2P lending is V2.0, not hackathon MVP.\
**Reason:** Lending adds collateral, repayment, default, dispute and
economic-risk complexity.

## ADR-007 --- FHE feature is Confidential Spending Guard

**Status:** Proposed; technical validation required\
**Decision:** Demonstrate encrypted spending limit comparison and
enforce the result.\
**Reason:** Gives Zama a concrete financial purpose.\
**Open risk:** Settlement must be gated by the contract/verified
authorization, not frontend-only logic.

## ADR-008 --- Onchain vs offchain responsibilities

**Status:** Accepted\
**Decision:** Financial settlement and enforceable authorization are
onchain; notifications, indexing and preferences may be offchain.\
**Reason:** Avoid unnecessary gas and preserve usability without
weakening settlement guarantees.

## ADR-009 --- Anoma service access (2026-12-21)

**Status:** Superseded 2026-12-22 — endpoints opened, see update below\
**Update (2026-12-22):** The Heliax backend/indexer are now publicly
reachable without credentials (`pay.v2.prod.heliax.app`,
`galileo.v2.prod.heliax.app`), and the official API client was ported
into `packages/anoma` (`anoma-api.ts`, `transfer.ts`, `balances.ts`).
Shielded balance display and send UI are live but gated to BSC mainnet
(chain 56) — Anoma's chain config does not include BSC testnet
support yet (requested from the AnomaPay community). The original
finding below is kept for history.\
**Original status:** Blocked pending credentials\
**Finding:** Official docs (`docs.anoma.net`) reference backend, indexer
and Envio endpoints and state access requires contacting Heliax. The
`anoma.money` service hostnames in the docs do not resolve publicly; the
SDK repository's own example uses `pay.prod.heliax.app` (backend) and
`galileo.prod.heliax.app` (indexer), which respond but require credentials.
Additionally, the published `@anomaorg/anoma-app-sdk` 2.0.1 does **not**
export the `TransferBackendClient` / `IndexerClient` / `EnvioClient` HTTP
clients described in the docs — they are not in the public repo's `src/`
either, so shielded transfers cannot be implemented against the public SDK
alone.\
**Decision:** Keep the Anoma Pay Address identity flow (works locally,
no services needed) and descope Anoma shielded deposit/transfer/withdraw
from the V0.5 MVP unless Heliax credentials are obtained before
Milestone B (Dec 29).\
**Fallback:** Zama confidential payments carry the "private payments"
story; Anoma remains a documented integration spike.

## ADR-010 --- FHE verdict enforcement model (2026-12-25)

**Status:** Accepted for V0.5 MVP\
**Context:** `ConfidentialSpendingGuard.checkSpend` produces an encrypted
`ebool` verdict; `consumeVerdict` makes it single-use onchain. The actual
token transfer is a separate ERC-20/Zama transaction, so the verdict does
not cryptographically gate settlement (B004).\
**Decision:** Accept demonstrative enforcement for the hackathon MVP.
`ConfidentialSpendingGuard` performs a genuine encrypted comparison and
stores a single-use verdict (`consumeVerdict` prevents replay), and the
`SpendingGuard` UI decrypts ALLOWED/DENIED results — but the confidential
transfer form does **not** currently require a verdict, so the check is
advisory, not enforced. Wiring verdict consumption into the transfer
flow (app-level gate) or into settlement (contract-level) is deferred to
V1.0.\
**Consequence:** The privacy claim is "encrypted spending-limit
computation with single-use onchain verdicts," not "payments gated by an
encrypted policy." This limitation is disclosed in the UI and docs; it
must not be overstated in the hackathon submission.\

## Open decisions

-   Embedded wallet provider and recovery (deferred to V1.0, ADR-001).
-   ~~Exact token(s) and addresses~~ — resolved: USDCMock `0xF468...24DC` (public) and cUSDCMock `0xbD87...9e78` (confidential) on BSC testnet.
-   ~~Anoma SDK version, endpoints and service dependencies~~ — resolved: SDK 2.0.1; endpoints open since 2026-12-22 (ADR-009 update); BSC testnet support pending.
-   ~~Zama version, confidential token and contract addresses~~ — resolved: `@zama-fhe/*` 3.9.2, cUSDCMock above, `ConfidentialSpendingGuard` `0x79d7...853f`, `ActivityRegistry` v7 `0xA48c...EF20`.
-   ~~Onchain vs signed offchain payment requests for MVP~~ — resolved: signed `onchain-finance:payment:v1` payload stored onchain via `ActivityRegistry.createRequest`.
-   ~~FHE authorization-to-settlement binding~~ — resolved for MVP: app-level enforcement accepted (ADR-010); contract-side binding deferred post-hackathon.
-   ~~QR schema finalization~~ — resolved: `onchain-finance:payment:v1` implemented.
-   ~~Indexing provider and private activity handling~~ — resolved for MVP: `ActivityRegistry` reads via `eth_call`, no indexer; confidential amounts stored as 0.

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

**Status:** Blocked pending credentials\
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

## Open decisions

-   Embedded wallet provider and recovery.
-   Exact token(s) and addresses (public USDCMock `0xF468...24DC` and cUSDCMock `0xbD87...9e78` verified live on BSC testnet 2026-12-21).
-   ~~Anoma SDK version, endpoints and service dependencies~~ — resolved: SDK 2.0.1; endpoints need Heliax credentials (ADR-009).
-   Zama version, confidential token and contract addresses.
-   Onchain vs signed offchain payment requests for MVP.
-   FHE authorization-to-settlement binding.
-   QR schema finalization.
-   Indexing provider and private activity handling.

# Product Roadmap and Release Plan

## Version strategy

  -----------------------------------------------------------------------
  Version                 Target                  Objective
  ----------------------- ----------------------- -----------------------
  V0.1                    Dec 19--22, 2026        Prove technical
                                                  feasibility and lock
                                                  architecture

  V0.5                    Jan 15, 2027            Hackathon MVP

  V1.0                    Post-hackathon          Reliable everyday
                                                  payment product

  V1.5                    Later                   Merchant and
                                                  multi-recipient
                                                  expansion

  V2.0                    Later                   Lending, payroll,
                                                  subscriptions and
                                                  multi-chain
  -----------------------------------------------------------------------

## V0.1 --- Technical proof (Dec 19--22)

Deliverables: - Monorepo scaffold. - External wallet connects to BNB
testnet. - Anoma keyring and Pay Address proof. - Anoma test
deposit/transfer proof where test infrastructure permits. - Zama
confidential token example deployed/interacted with. - FHE comparison
proof. - Embedded wallet provider decision or documented deferral. -
Confirmed environment variables, SDK versions and endpoints.

Exit gate: - Both Anoma and Zama have working technical proof paths. -
No unresolved blocker makes V0.5 impossible. - Architecture decisions
are recorded.

## V0.5 --- Hackathon MVP (Dec 23--Jan 15)

### Milestone A: Payment foundation (Dec 23--28)

-   Wallet connection and chain handling.
-   Public token transfer.
-   Payment request.
-   Payment links and QR.
-   Recipient confirmation.
-   Basic activity and transaction status.

### Milestone B: Anoma private payments (Dec 29--Jan 3)

-   Keyring setup and recovery guidance.
-   Pay Address display.
-   Shielded deposit.
-   Shielded transfer.
-   Withdrawal.
-   Private activity.

### Milestone C: Zama confidential logic (Jan 4--8)

-   Confidential token integration.
-   Encrypted limit and payment amount.
-   FHE comparison.
-   Enforced allow/reject path.
-   Authorized decryption and privacy disclosures.

### Milestone D: Stabilization (Jan 9--11)

-   End-to-end testing.
-   Failure-state testing.
-   Privacy leakage review.
-   Testnet deployment.
-   Responsive UI.

### Milestone E: Submission (Jan 12--15)

-   README and docs.
-   Demo script and recording.
-   X introduction.
-   HackQuest submission.
-   Verify all links and deployments.

## V1.0 --- Product hardening

-   Embedded wallet onboarding and tested recovery.
-   Enhanced payment identity.
-   Scheduled payments and keeper.
-   In-app notifications.
-   Merchant payment page and receipts.
-   Monitoring, rate limiting and operational support.
-   Independent security review before meaningful-value deployment.

## V1.5 --- Business payments

-   Merchant profiles.
-   Multi-recipient transfers.
-   Bulk payment tooling.
-   Payroll preparation.
-   Advanced receipts and reconciliation.

## V2.0 --- Financial expansion

-   P2P loan offers and acceptance.
-   Collateralized lending/escrow.
-   Repayment schedules and default rules.
-   Subscriptions.
-   Multi-chain support.
-   Advanced financial controls.

## Scope control

A new feature cannot enter V0.5 unless: 1. It is necessary for a stated
hackathon requirement or core user journey. 2. It does not delay Anoma
and Zama integration. 3. It has acceptance criteria and a test owner. 4.
The product owner explicitly approves the scope change.

## Critical path

1.  SDK/service availability.
2.  Anoma end-to-end shielded transfer.
3.  Zama FHE comparison and enforcement.
4.  Public payment and payment initiation.
5.  Integration and privacy review.
6.  Demo and submission.

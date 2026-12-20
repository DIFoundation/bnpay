# Smart Contract Specification

## 1. Scope

This document defines application contract responsibilities. It does not
replace protocol documentation or audited interface specifications.
Exact interfaces, library versions and deployment addresses must be
taken from the selected Anoma and Zama releases.

## 2. Contract inventory

  -----------------------------------------------------------------------------
  Contract                      Version                 Responsibility
  ----------------------------- ----------------------- -----------------------
  `PaymentRequest`              V0.5 if onchain request Request creation,
                                state is chosen         cancellation and expiry

  `UserRegistry`                V1.0                    Optional public
                                                        username/identity
                                                        mapping

  `ConfidentialSpendingGuard`   V0.5                    FHE comparison and
                                                        authorization result

  `ScheduledPayments`           V1.0                    Scheduled transfer
                                                        conditions

  `LoanEscrow`                  V2.0                    Loan collateral,
                                                        disbursement and
                                                        repayment
  -----------------------------------------------------------------------------

Anoma pool contracts and Zama confidential token contracts should be
integrated using their official supported interfaces. Do not redeploy or
modify protocol contracts without a clear requirement.

## 3. PaymentRequest requirements

Possible state: - `requester` - `token` - `amount` (optional/fixed
depending on request type) - `createdAt` - `expiresAt` - `status` -
`memoHash` or non-sensitive reference

Required operations: - create request; - cancel request; - mark paid
only through a valid settlement path; - query request state.

Security: - prevent duplicate settlement; - enforce expiry; - validate
token and amount; - prevent unauthorized cancellation; - do not place
private payment details in public events.

If the MVP uses signed offchain requests instead, document signature
domain, nonce, expiry, chain ID and replay protection.

## 4. ConfidentialSpendingGuard requirements

Purpose: demonstrate genuine FHE logic over encrypted values.

Conceptual flow: 1. User encrypts a spending limit through the supported
Zama client. 2. User encrypts a proposed payment amount. 3. Contract
receives validated encrypted inputs. 4. Contract performs encrypted
comparison. 5. Contract stores or returns a controlled encrypted result.
6. Settlement authorization is linked to that result. 7. Only explicitly
authorized parties may decrypt the permitted output.

Critical design question: **How does the FHE result actually gate
settlement?**

A frontend-only check is not sufficient. The contract or a verifiable
authorization mechanism must enforce the result. Do not release funds
based solely on a client assertion that the payment passed.

Required tests: - amount below limit; - amount equal to limit; - amount
above limit; - unauthorized caller; - invalid/stale encrypted input; -
replay attempt; - unauthorized decryption; - failure in the settlement
path.

Do not emit encrypted input handles or sensitive metadata unless the
protocol requires it and the leakage is understood. Never emit plaintext
amount or limit.

## 5. ScheduledPayments (V1.0)

Required fields: - payer; - recipient; - token; - amount; - next
execution timestamp; - interval or schedule definition; - expiry/end
condition; - remaining execution count or maximum total; - cancellation
state; - allowance/authorization reference.

Execution: - external keeper submits transaction; - contract verifies
due time and authorization; - contract enforces remaining amount and
execution count; - contract updates state to prevent replay; - failed
executions follow documented retry semantics.

A contract cannot execute itself at a timestamp.

## 6. LoanEscrow (V2.0)

Do not implement for hackathon MVP.

Future requirements: - offer ID; - lender and borrower; - principal and
asset; - collateral asset and amount; - interest/fee terms; - due
date; - repayment state; - default and liquidation rules; - dispute or
emergency handling.

Do not deploy lending without a threat model, economic review and legal
review appropriate to the deployment.

## 7. Events

Events should contain only information intended to be public. For each
event, document: - indexed fields; - non-indexed fields; - what an
observer can infer; - whether it links a public wallet to a private
identity; - whether it leaks timing, amount or recipient metadata.

## 8. Engineering standards

-   Solidity version pinned.
-   Foundry tests required.
-   Checks-effects-interactions.
-   Reentrancy protection where relevant.
-   Access control and ownership transfer reviewed.
-   Safe token transfer handling.
-   No unbounded loops over user-controlled arrays.
-   Custom errors for expected failures.
-   Fuzz tests for financial invariants.
-   No upgradeability unless required and explicitly reviewed.
-   Verify deployment bytecode and addresses.

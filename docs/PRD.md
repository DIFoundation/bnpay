# Product Requirements Document (PRD)

## 1. Document control

  Field                      Value
  -------------------------- --------------------------------------
  Product                    Onchain Finance (working title)
  Document                   Product Requirements Document
  Version                    0.1
  Status                     Baseline for implementation planning
  Date                       19 December 2026
  Hackathon deadline         15 January 2027, 23:59 UTC
  Primary chain              BNB Smart Chain
  Primary hackathon tracks   AnomaPay and Zama

## 2. Executive summary

Onchain Finance is a self-custodial everyday finance application that
makes onchain payments feel familiar while giving users control over
custody, payment authorization and transaction privacy.

The application supports public BNB Chain payments and private payment
flows through AnomaPay. It also uses Zama's Fully Homomorphic Encryption
(FHE) capabilities for confidential financial computation. The product
is designed to expand after the hackathon into scheduled payments,
merchant payments, payroll, subscriptions and peer-to-peer lending.

The hackathon release must prove a coherent product experience, not
merely display integrations. Its critical proof points are: 1. A user
can connect a compatible external EVM wallet and complete a public token
transfer. 2. A user can establish an Anoma private payment identity and
complete a shielded payment flow. 3. A user can interact with a Zama
confidential token/contract flow and demonstrate a real FHE computation
over encrypted inputs. 4. Payment requests, links and QR codes provide a
usable payment initiation experience. 5. The UI accurately explains what
each privacy mode protects and does not overstate confidentiality.

## 3. Problem statement

Most everyday payment applications prioritize convenience but rely on
custodial account models or expose payment metadata through conventional
payment rails. Many onchain applications, in contrast, assume users
understand wallets, addresses, gas, token approvals and transaction
explorers.

Users need a simpler self-custodial experience that combines: - familiar
payment interactions; - user-controlled signing and custody; - public
settlement where transparency is desired; - shielded payments where
transaction privacy is desired; - confidential financial rules where
sensitive values should be processed without plaintext exposure.

## 4. Product vision and positioning

**Vision:** Make self-custodial onchain finance usable for everyday
payments, with privacy and authorization built into the payment
experience.

**Positioning:** A privacy-aware onchain finance app, not a bank,
custodial wallet, lending protocol or generic DeFi dashboard.

**Core promise:** Users can choose how a payment is made, understand
what information is exposed, and authorize the financial action
themselves.

## 5. Goals

### 5.1 Hackathon goals (V0.5)

-   Demonstrate public token payments on BNB Chain testnet.
-   Demonstrate Anoma shielded payment functionality end-to-end.
-   Demonstrate Zama FHE computation over encrypted financial values.
-   Provide payment requests, payment links and QR-based payment
    initiation.
-   Support external EVM wallet connection.
-   Provide clear separation between public balances, Anoma-shielded
    balances and Zama confidential state.
-   Deliver a responsive, understandable interface and reproducible
    demo.
-   Publish architecture, privacy and setup documentation.

### 5.2 Product goals (V1.0+)

-   Provide reliable embedded self-custodial wallet onboarding.
-   Improve payment identity and recipient discovery.
-   Add scheduled payments and merchant payment workflows.
-   Improve notifications, transaction receipts and operational
    monitoring.
-   Prepare for independent security review.

### 5.3 Non-goals for V0.5

-   Fiat deposits, withdrawals or bank integrations.
-   Custodial user balances or custody of user private keys.
-   Mainnet financial deployment.
-   Unsecured lending or credit scoring.
-   Full payroll, subscriptions or merchant settlement suite.
-   Cross-chain bridging.
-   Autonomous AI payment execution.
-   Claiming all user activity is private.
-   Custom cryptographic primitives or a new privacy pool.

## 6. Target users and personas

### Persona A --- Everyday onchain user

Wants to send and receive stablecoins without manually copying long
addresses every time. Values a clear wallet experience and predictable
transaction feedback.

### Persona B --- Privacy-conscious individual

Wants the option to make shielded transfers and understand the
difference between public and private payment flows.

### Persona C --- Freelancer or creator

Needs payment requests, links, QR codes and clear receipts to collect
money from clients or supporters.

### Persona D --- Small merchant or community operator

Needs simple payment initiation and eventually multiple-recipient,
scheduled or bulk payments.

## 7. Product principles

1.  **Self-custody:** Users authorize transactions. The application must
    not silently move funds.
2.  **Privacy honesty:** Explain the privacy mechanism and residual
    metadata exposure.
3.  **Explicit consent:** Payment execution requires an explicit user
    action or previously authorized, bounded automation.
4.  **Protocol separation:** Anoma shielded payments and Zama FHE are
    different mechanisms and must not be presented as interchangeable.
5.  **Progressive complexity:** Hide protocol complexity without hiding
    material risk.
6.  **Verifiable state:** Show pending, confirmed, failed and cancelled
    states based on reliable transaction evidence.
7.  **Security over feature count:** A smaller tested release is better
    than a broad unverified product.

## 8. Wallet and account requirements

### WAL-001 --- External EVM wallet connection

**Version:** V0.1 / V0.5\
Users must be able to connect a supported EVM wallet using the selected
connector stack.

Acceptance: - User can connect and disconnect. - App detects the active
account and chain. - Unsupported network state is clearly handled. -
User is prompted to switch to the supported BNB testnet. - No
transaction is signed without wallet approval.

### WAL-002 --- Embedded self-custodial wallet

**Version:** V1.0 (provider spike in V0.1)\
Support an embedded wallet using a vetted provider and explicit recovery
model.

Acceptance: - Account creation and authentication work. - Signing is
user-authorized. - Recovery process is documented and tested. - Private
keys are not stored in plaintext in the app database or logs. - Provider
custody model and trust assumptions are disclosed.

### WAL-003 --- Anoma private payment identity

**Version:** V0.1 spike / V0.5\
Create or restore the Anoma keyring and expose the user's Pay Address.

Acceptance: - User can create or restore the supported keyring. - Pay
Address can be copied and shared. - Keyring secrets are not logged or
sent to an application backend. - User receives clear recovery guidance.

### WAL-004 --- Unified wallet overview

**Version:** V0.5\
Display public EVM assets and Anoma-shielded assets as distinct balance
categories. Zama confidential state must be separately labelled where
applicable.

Acceptance: - Balance source and network are clear. - Loading,
unavailable and error states are shown. - No unsupported balance is
fabricated or inferred. - The UI does not imply that distinct protocol
balances are fungible or automatically interchangeable.

## 9. Payment requirements

### PAY-001 --- Public token transfer

**Version:** V0.5\
Allow a user to send a supported token to a recipient address on BNB
testnet.

Acceptance: - Validate address, token, amount and available balance. -
Show recipient, amount, network and estimated transaction details before
signing. - Require explicit wallet authorization. - Show transaction
hash and confirmation state. - Handle rejection, revert, insufficient
funds and network errors.

### PAY-002 --- Receive payment

**Version:** V0.5\
Show the user's supported receiving address and allow copying/sharing.

Acceptance: - Address is copied accurately. - Chain and token context
are visible. - QR code encodes a defined, versioned payment payload. -
No private key or secret is included in the QR.

### PAY-003 --- Payment request

**Version:** V0.5 basic; V1.0 advanced\
Allow a user to create a request specifying recipient identity, token,
amount (optional where supported), memo (optional) and expiry.

Acceptance: - Request has a unique identifier. - Request status can be
pending, paid, cancelled or expired. - Request creation does not itself
transfer funds. - The payer must separately authorize settlement. -
Invalid or expired requests cannot be treated as payable.

### PAY-004 --- Payment link

**Version:** V0.5\
Generate a shareable URL that opens a payment detail/confirmation page.

Acceptance: - Link resolves to a valid request or payment intent. - Link
payload is validated. - Link does not authorize or execute a transfer
automatically. - User sees recipient and payment details before
signing. - Expired/cancelled links are handled.

### PAY-005 --- QR payment

**Version:** V0.5\
Generate and scan QR codes for receiving details or payment requests.

Acceptance: - QR payload follows a documented schema. - Scanner rejects
malformed or unsupported payloads. - Scanning only populates payment
details; it does not execute a payment. - Recipient and amount are shown
for confirmation.

### PAY-006 --- Recipient verification

**Version:** V0.5 basic; V1.0 enhanced\
Display the resolved recipient identity and compare it with the user's
intended recipient before authorization.

Acceptance: - Show address/Pay Address and available verified identity
data. - Clearly label unverified identities. - Never claim an address is
verified solely because a user supplied a display name. - User can
cancel before signing.

### PAY-007 --- Payment receipts

**Version:** V0.5 basic; V1.0 enhanced\
Provide a receipt for confirmed public payments and accessible private
payment records.

Acceptance: - Receipt distinguishes submitted from confirmed. - Includes
supported reference identifiers and token/amount only where the user is
authorized to see them. - Private receipt data is not publicly indexed
or exposed to unauthorized viewers.

### PAY-008 --- Multi-recipient transfer

**Version:** V1.0\
Support batch or multi-recipient payments using a supported protocol
flow.

Acceptance: - Recipient list and total are reviewed before
authorization. - Partial failure semantics are documented. - User
authorizes the complete operation. - Limits and gas requirements are
displayed.

## 10. Privacy requirements

### PRI-001 --- Privacy mode selection

**Version:** V0.5\
Before initiating a payment, user can choose a supported public or
shielded route. Zama confidential features are presented separately as
confidential computation.

Acceptance: - User can identify the selected mechanism. - The UI
explains relevant privacy properties and limitations. - No fallback from
private to public occurs silently. - If a private route is unavailable,
user must explicitly choose another route.

### PRI-002 --- Anoma shielded deposit

**Version:** V0.5\
Allow deposit of supported ERC-20 assets into the Anoma shielded system.

Acceptance: - Deposit uses supported SDK/protocol methods. - User
approves token allowance where required. - User confirms the deposit. -
UI explains that the public deposit transaction can reveal the
depositing EVM address and timing. - Deposit result is verified.

### PRI-003 --- Anoma shielded transfer

**Version:** V0.5\
Allow a shielded transfer to a valid Anoma Pay Address.

Acceptance: - Transfer uses the supported Anoma SDK. - User explicitly
authorizes it. - App handles proof generation and service errors. -
Private activity is visible to the authorized user. - No sensitive
witness, secret or private payload is written to logs.

### PRI-004 --- Anoma withdrawal

**Version:** V0.5\
Allow withdrawal from the shielded system to a user-controlled EVM
address.

Acceptance: - User reviews destination and amount. - Withdrawal is
explicitly authorized. - UI explains that withdrawal may reveal
destination and timing. - Result is confirmed.

### PRI-005 --- Zama confidential token integration

**Version:** V0.1 spike / V0.5\
Integrate supported Zama confidential token contracts and required
encryption/decryption flows.

Acceptance: - Uses supported Zama libraries and deployment addresses. -
Encrypted inputs are prepared according to the supported client API. -
Access control for decryption is explicit. - Plaintext secrets are not
logged. - Contract interactions are tested on BNB testnet.

### PRI-006 --- Confidential Spending Guard

**Version:** V0.5\
Demonstrate an FHE computation that compares an encrypted proposed
payment amount with an encrypted spending limit.

Acceptance: - Spending limit is encrypted before submission. - Proposed
amount is encrypted before submission. - Contract performs a genuine FHE
comparison. - Contract enforces the resulting authorization/rejection. -
Sensitive values are not emitted in public events. - Decryption
permissions and observable outputs are documented. - Tests demonstrate
both allowed and rejected cases. - Any public outcome leakage is
documented.

### PRI-007 --- Privacy explanation and disclosure

**Version:** V0.5\
Explain the difference between public settlement, Anoma shielded
payments and Zama confidential computation.

Acceptance: - User can open a concise explanation before using each
route. - UI does not promise anonymity or total secrecy. - Known
metadata leakage is documented. - Privacy status is not inferred from
visual masking alone.

## 11. Activity and notifications

### ACT-001 --- Activity history

**Version:** V0.5\
Show the user's accessible public and private payment history.

Acceptance: - Public activity is sourced from chain/indexer evidence. -
Private activity is sourced only from authorized protocol/user data. -
Pending, confirmed, failed and cancelled states are distinct. - Indexing
delay is communicated.

### ACT-002 --- In-app notifications

**Version:** V1.0\
Provide notifications for payment request updates and transaction status
changes.

### ACT-003 --- Push/email notifications

**Version:** V1.0+\
Optional notification channels, with user consent and privacy-preserving
content.

## 12. Scheduled payments

### SCH-001 --- Scheduled payment setup

**Version:** V1.0\
Allow a user to configure a future payment with recipient, token,
amount, execution time, expiry and spending bounds.

### SCH-002 --- Execution automation

**Version:** V1.0\
A keeper submits the due transaction. The contract independently checks
schedule and authorization conditions.

### SCH-003 --- Cancellation and failure

**Version:** V1.0\
User can cancel before execution; failures are surfaced and do not
silently retry without defined rules.

**Constraint:** Contracts do not wake themselves up. Execution requires
an external keeper/automation transaction.

## 13. Merchant payments

### MER-001 --- Merchant payment page

**Version:** V1.0\
Allow a merchant to create a payment request with amount, token, order
reference and expiry.

### MER-002 --- Merchant receipts and settlement history

**Version:** V1.0\
Provide a merchant-facing record of confirmed payments and relevant
transaction references.

### MER-003 --- Merchant profile

**Version:** V1.5\
Add business profile, verified payment identity and reusable payment
configuration.

## 14. Peer-to-peer lending

### LEND-001 --- Loan offer creation

**Version:** V2.0\
Lender creates an offer with principal, asset, repayment terms,
duration, collateral and expiry.

### LEND-002 --- Borrower acceptance

**Version:** V2.0\
Borrower reviews and accepts terms with explicit authorization.

### LEND-003 --- Loan escrow and disbursement

**Version:** V2.0\
Contract holds collateral or applies an explicitly documented lending
model before disbursement.

### LEND-004 --- Repayment and default handling

**Version:** V2.0\
Support repayments, late status and defined default/liquidation rules.

**Constraint:** No unsecured lending or automated creditworthiness
claims in the hackathon MVP.

## 15. Profile and security

### SEC-001 --- Payment identity profile

**Version:** V0.5 basic; V1.0 enhanced\
Display public wallet address and Anoma Pay Address separately. Optional
username mapping must not imply cryptographic verification unless
actually verified.

### SEC-002 --- Transaction authorization

**Version:** V0.5\
All transfers require explicit user authorization or a previously
established, bounded onchain permission.

### SEC-003 --- Spending policy

**Version:** V0.5 for Zama confidential guard; V1.0 for public limits\
Support the encrypted limit demonstration and later configurable public
policy controls.

### SEC-004 --- Secret handling

**Version:** V0.1 onward\
Never log seed phrases, private keys, raw keyring secrets, encryption
secrets or sensitive witness data.

### SEC-005 --- Session and device management

**Version:** V1.0\
Provide session visibility and supported revocation controls.

## 16. UX and accessibility requirements

-   Mobile-first responsive layouts.
-   Clear transaction review before signing.
-   Plain-language error messages.
-   Loading and pending states for asynchronous proof generation and
    chain confirmation.
-   No misleading balance totals across different privacy systems.
-   Accessible labels, keyboard navigation and readable contrast.
-   Explain gas, network and token context.
-   Avoid requiring users to understand cryptographic terminology to
    complete basic payments.

## 17. Non-functional requirements

### Performance

-   Keep initial app shell lightweight.
-   Use loading states for RPC, indexer and privacy SDK operations.
-   Avoid blocking the entire UI during proof generation.
-   Cache only data that is safe to cache.

### Reliability

-   Handle wallet disconnection, RPC failure, indexer lag, rejected
    signatures and protocol service unavailability.
-   Never display success until the relevant protocol/chain result is
    verified.
-   Provide retry only when retry is safe and idempotency is understood.

### Security

-   Validate all user inputs and external payloads.
-   Use audited libraries and supported protocol contracts.
-   Do not expose secrets in browser logs, telemetry or error reporting.
-   Protect API routes and rate-limit abuse-prone endpoints.
-   No autonomous transfer execution.

### Compatibility

-   Current supported desktop browsers and mobile browser layouts.
-   Wallet connectors supported by the selected wallet library.
-   BNB testnet deployment for hackathon.

## 18. Analytics and success metrics

Hackathon success metrics: - Successful public transfer demo. -
Successful Anoma shielded transfer demo. - Successful Zama encrypted
comparison demo with both pass and fail cases. - No critical or
high-severity unresolved security issue in the demo path. - Complete
reproducible setup and deployment documentation. - Clear explanation of
privacy boundaries.

Post-launch product metrics: - Wallet onboarding completion rate. -
Payment initiation-to-confirmation rate. - Payment request completion
rate. - Failed transaction rate. - Private payment completion rate. -
Support incidents per 100 transactions. - User understanding of privacy
modes.

## 19. Version allocation summary

  -----------------------------------------------------------------------
  Version                             Scope
  ----------------------------------- -----------------------------------
  V0.1                                Architecture, wallet and privacy
                                      integration spikes, testnet
                                      contract proofs

  V0.5                                Hackathon MVP: external wallet,
                                      public payments, Anoma private
                                      payments, Zama FHE guard, requests,
                                      links, QR, activity, security

  V1.0                                Product hardening, embedded wallet,
                                      scheduled payments, merchant
                                      basics, enhanced identity and
                                      notifications

  V1.5                                Merchant profiles, multi-recipient
                                      payments, richer operational tools

  V2.0                                P2P lending, payroll,
                                      subscriptions, advanced financial
                                      features and multi-chain expansion
  -----------------------------------------------------------------------

## 20. Open product decisions

The following must be resolved during V0.1: - Embedded wallet provider
and recovery model. - Exact supported test token(s). - Anoma SDK
version, endpoints, keyring storage and service availability. - Zama
FHEVM version, confidential token standard and deployment addresses. -
Whether payment request records are onchain or signed/offchain in the
MVP. - QR payload schema and payment-link expiry policy. - Indexing
approach and privacy boundary. - Exact semantics of Zama spending guard,
including how payment settlement is linked to the FHE authorization
result.

## 21. Definition of done

A feature is done only when: 1. Requirements and acceptance criteria are
met. 2. Positive and negative tests pass. 3. Wallet authorization and
failure states are handled. 4. No sensitive data is leaked through
logs/events. 5. Documentation is updated. 6. Deployed behavior matches
the tested code. 7. A reviewer can reproduce the feature using
documented steps.

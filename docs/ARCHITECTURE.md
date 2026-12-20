# System Architecture

## 1. Architecture overview

Use a modular monolith frontend with isolated protocol adapters and
independently deployable smart contracts. Avoid microservices until
operational scale requires them.

``` mermaid
flowchart TB
  USER[User]
  subgraph APP[Next.js Application]
    UI[Feature UI]
    WALLET[Wallet Manager]
    PAYMENT[Payment Orchestrator]
    PRIVACY[Privacy Router]
    ACTIVITY[Activity Read Model]
  end
  subgraph ADAPTERS[Protocol Adapters]
    EVM[EVM / viem Adapter]
    ANOMA[Anoma SDK Adapter]
    ZAMA[Zama FHE Adapter]
  end
  subgraph BNB[BNB Chain Testnet]
    REG[Registry / Request Contracts]
    TOKEN[ERC-20 Test Token]
    FHECON[Confidential FHE Contracts]
  end
  INDEX[Indexer / Read API]
  KEEPER[Automation Keeper - V1]
  USER --> UI
  UI --> WALLET
  UI --> PAYMENT
  UI --> PRIVACY
  PAYMENT --> EVM
  PAYMENT --> ANOMA
  PRIVACY --> ANOMA
  PRIVACY --> ZAMA
  EVM --> REG
  EVM --> TOKEN
  ZAMA --> FHECON
  REG --> INDEX
  TOKEN --> INDEX
  FHECON --> INDEX
  KEEPER --> REG
```

## 2. Architectural principles

-   Keep wallet signing client-side or within the selected
    self-custodial wallet provider.
-   Do not build cryptographic primitives.
-   Treat Anoma and Zama as separate adapters.
-   Do not route a failed private payment silently through a public
    route.
-   Keep private user data out of public indexing and analytics.
-   Use contracts for enforceable authorization and settlement rules.
-   Use offchain services for indexing, notifications and scheduled
    transaction submission only where appropriate.
-   Never trust a frontend-only check for financial authorization.

## 3. Frontend modules

-   `wallets`: EVM wallet and Anoma keyring/payment identity.
-   `payments`: public transfer, payment initiation and payment review.
-   `requests`: request lifecycle and payment-link resolution.
-   `privacy`: mode selection, privacy disclosures and protocol routing.
-   `activity`: public and authorized private transaction views.
-   `profile`: identity, settings and wallet management.
-   `shared`: token metadata, formatting, validation and common UI.

Suggested structure:

``` text
apps/web/
  app/
  components/
  features/
    wallets/
    payments/
    requests/
    privacy/
    activity/
    profile/
  lib/
  hooks/
```

## 4. Wallet model

Three account concepts must remain distinct: 1. EVM wallet address ---
public BNB Chain account. 2. Anoma Pay Address --- private payment
identity. 3. Zama confidential account/token state --- encrypted
contract state and authorized decryption permissions.

A single user profile can associate these identities, but association
must not imply that the underlying protocols share keys, balances or
recovery.

## 5. Protocol adapters

### EVM adapter

Responsibilities: - wallet connection and chain detection; - ERC-20
balance and allowance reads; - transaction preparation and signing; -
transaction receipt and confirmation tracking.

### Anoma adapter

Responsibilities: - initialize supported SDK; - create/restore
keyring; - retrieve Pay Address; - deposit, shielded transfer and
withdrawal; - private balance and authorized activity reads; - protocol
errors and service health.

### Zama adapter

Responsibilities: - initialize FHE client according to supported
version; - encrypt inputs; - submit encrypted inputs; - call
confidential contract; - handle authorized decryption; - expose typed
results without leaking raw secrets.

## 6. Contract boundaries

-   `UserRegistry`: optional identity mapping; avoid making a public
    username registry a privacy deanonymization tool.
-   `PaymentRequest`: request lifecycle, expiry and cancellation.
-   `PaymentAuthorization`: only if required to bind policy result to
    settlement.
-   `ConfidentialSpendingGuard`: FHE comparison and authorization.
-   Anoma shielded pool: use protocol contracts and SDK; do not
    reimplement.

Do not deploy custom scheduled payment contracts in V0.5 unless the core
integrations are complete.

## 7. Data flow boundaries

Public chain data: - public wallet address; - public token transfer
events; - contract events intentionally designed as public; -
transaction hashes and confirmation state.

Private protocol data: - Anoma keyring secrets and private witness
data; - private balance and shielded activity; - Zama encryption secrets
and confidential plaintext values; - authorized decryption outputs.

The backend/indexer must not receive or persist private secrets. Any
private activity cache must be user-scoped, encrypted where appropriate,
and documented.

## 8. Network and environment

-   Local development: Anvil and mocked protocol adapters where useful.
-   Integration: BNB Smart Chain testnet.
-   Hackathon demo: BNB testnet contracts and documented test assets.
-   Production: separate design and security review; do not reuse
    testnet assumptions.

## 9. Observability

Record: - correlation ID; - operation type; - non-sensitive status; -
chain ID; - transaction hash where public; - error category.

Never record: - seed phrase; - private key; - keyring secret; - FHE
encryption secret; - raw private witness; - confidential plaintext
values; - private recipient data unless strictly necessary and
protected.

## 10. Architecture validation gates

-   Anoma SDK proof works in a clean sample app.
-   Zama encrypted comparison works in a minimal contract.
-   Wallet provider's self-custody and recovery model is verified.
-   Private data boundaries are reviewed.
-   All protocol versions and deployed addresses are pinned in
    configuration and docs.

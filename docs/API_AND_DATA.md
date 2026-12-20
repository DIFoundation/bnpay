# API and Data Model

## 1. Design principle

Keep application data models separate from protocol-specific payloads.
Use typed adapters so UI components do not depend directly on SDK
internals.

## 2. Core entities

### UserProfile

-   `id`: application identifier
-   `displayName`: optional
-   `username`: optional
-   `createdAt`
-   `updatedAt`

### WalletConnection

-   `id`
-   `userId`
-   `walletType`: `external` or `embedded`
-   `address`
-   `chainId`
-   `connectedAt`

Do not store private keys or seed phrases in this entity.

### PrivatePaymentIdentity

-   `userId`
-   `protocol`: `anoma`
-   `payAddress`
-   `keyringReference`: local/provider-managed reference only; never raw
    secret
-   `createdAt`

### PaymentIntent

-   `id`
-   `chainId`
-   `tokenAddress`
-   `amount`
-   `recipient`
-   `memo`
-   `expiresAt`
-   `status`
-   `createdAt`

Treat `memo` as potentially sensitive. Do not put plaintext memo onchain
by default.

### PaymentTransaction

-   `id`
-   `mode`: `public`, `anoma_shielded`, `zama_confidential`
-   `status`: `draft`, `awaiting_signature`, `submitted`, `confirmed`,
    `failed`, `cancelled`
-   `txHash`: optional
-   `protocolReference`: optional
-   `createdAt`
-   `updatedAt`

Only store values the current user is authorized to see. Private
transaction amount/recipient must not be copied into a shared public
activity table.

### ConfidentialPolicy

-   `id`
-   `owner`
-   `policyType`: `spending_limit`
-   `ciphertextHandle` or protocol-specific encrypted reference
-   `createdAt`
-   `updatedAt`

The exact type must follow the Zama version's supported handle and ACL
model.

## 3. Adapter interface concepts

### EVM adapter

-   `connect()`
-   `disconnect()`
-   `getChainId()`
-   `switchChain(chainId)`
-   `getTokenBalance(token, account)`
-   `prepareTransfer(input)`
-   `submitTransaction(request)`
-   `getTransactionStatus(hash)`

### Anoma adapter

-   `initialize()`
-   `createOrRestoreKeyring()`
-   `getPayAddress()`
-   `getPrivateBalance(token)`
-   `deposit(input)`
-   `transfer(input)`
-   `withdraw(input)`
-   `getPrivateActivity()`

### Zama adapter

-   `initialize()`
-   `encryptInput(value, type)`
-   `setSpendingLimit(input)`
-   `evaluatePayment(input)`
-   `decryptAuthorizedResult(handle)`

These are application-level conceptual method names, not assertions
about official SDK method names. Implementations must map to the exact
pinned SDK APIs.

## 4. Payment link and QR payload

Define a versioned payload. Example:

``` json
{
  "schema": "onchain-finance:payment:v1",
  "chainId": 97,
  "requestId": "unique-request-id",
  "recipient": "0x...",
  "token": "0x...",
  "amount": "optional-decimal-string",
  "expiresAt": 0
}
```

Rules: - Never include private keys, seed phrases or secrets. - Validate
schema and chain ID. - Resolve request from trusted application/contract
state. - Treat all QR and URL values as untrusted input. - Opening a
payload never executes payment. - Signed requests must include nonce,
expiry, chain/domain separation and signer verification.

## 5. API routes

Use server routes only for non-secret application support: - public
request resolution; - public metadata; - notification delivery; - safe
indexing/read models; - rate-limited utility endpoints.

Do not proxy private keyring secrets, FHE secrets or raw private witness
data through the application server.

## 6. Environment variables

Use `.env.example` placeholders and keep actual values out of version
control.

Expected categories: - BNB testnet RPC URL; - chain ID; - public token
addresses; - application contract addresses; - Anoma service/indexer
configuration required by selected SDK; - Zama network and contract
configuration; - optional indexing endpoint; - optional notification
provider credentials.

Only expose variables with a `NEXT_PUBLIC_` prefix when they are safe
for every browser user to see. Never put private keys or secret API
credentials in public variables.

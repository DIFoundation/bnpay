# Test Plan

## 1. Testing objectives

Verify correctness, security, usability and privacy boundaries across
public payments, Anoma shielded transfers and Zama confidential
computation.

## 2. Test layers

-   Unit tests: validation, formatting, state transitions and helper
    functions.
-   Contract tests: authorization, invariants, replay protection and
    failure paths.
-   Adapter tests: mocked protocol responses and error normalization.
-   Integration tests: actual wallet, RPC, Anoma and Zama testnet
    services.
-   End-to-end tests: complete user journeys.
-   Manual privacy tests: events, logs, browser storage and observable
    metadata.
-   Responsive/accessibility checks.

## 3. Core test scenarios

### Wallet

-   Connect supported wallet.
-   Disconnect.
-   Switch to wrong network and recover.
-   Reject signature.
-   Wallet becomes unavailable mid-flow.
-   User changes active account.

### Public payment

-   Valid transfer.
-   Invalid address.
-   Zero/negative/too-large amount.
-   Insufficient balance.
-   Insufficient allowance.
-   User rejects transaction.
-   Transaction reverts.
-   RPC timeout.
-   Pending transaction and delayed confirmation.

### Payment request/link/QR

-   Create valid request.
-   Cancel request.
-   Expired request.
-   Duplicate settlement attempt.
-   Malformed link.
-   Wrong chain ID.
-   Tampered amount or recipient.
-   QR payload parse.
-   QR does not trigger automatic payment.

### Anoma

-   Create keyring.
-   Restore keyring.
-   Display Pay Address.
-   Deposit supported token.
-   Shielded transfer to valid Pay Address.
-   Invalid recipient.
-   Insufficient private balance.
-   Withdraw.
-   Service/indexer unavailable.
-   Proof generation failure.
-   Verify no secrets in console/network logs.
-   Verify public deposit/withdrawal disclosure.

### Zama

-   Initialize FHE client.
-   Encrypt spending limit.
-   Encrypt proposed amount.
-   Submit encrypted inputs.
-   Below-limit case passes.
-   Equal-limit behavior matches defined rule.
-   Above-limit case rejects.
-   Unauthorized decrypt fails.
-   Replay attempt fails.
-   Stale/invalid ciphertext input fails.
-   FHE result actually gates settlement.
-   No plaintext amount or limit in events/logs.

### Activity

-   Pending state.
-   Confirmed state.
-   Failed state.
-   Indexer lag.
-   Private activity access control.
-   No cross-user private record exposure.

## 4. Acceptance gates

P0 release cannot pass if: - a payment can execute without required user
authorization; - the FHE result is not enforced by contract/verified
authorization; - Anoma private flow is only a UI simulation; - sensitive
secrets appear in logs or repository; - privacy labels materially
misrepresent behavior; - critical funds-loss bug remains unresolved.

## 5. Evidence

For each test, record: - test ID; - environment; - commit hash; -
contract address/version; - transaction hash if public; - expected
result; - actual result; - pass/fail; - issue link.

## 6. Demo test script

1.  Connect external wallet to BNB testnet.
2.  Show token balance.
3.  Send a public payment to a second account.
4.  Create a payment request and open its link/QR.
5.  Switch to private payment.
6.  Show Anoma Pay Address and complete a shielded transfer.
7.  Show the private balance/activity available to the authorized user.
8.  Open confidential spending guard.
9.  Set an encrypted limit.
10. Submit a below-limit encrypted payment and show success.
11. Submit an above-limit encrypted payment and show rejection.
12. Explain privacy distinctions and known limitations.

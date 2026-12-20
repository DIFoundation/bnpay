# Privacy and Security Specification

## 1. Purpose

Define the privacy claims, sensitive data boundaries, threat model and
minimum security controls.

## 2. Privacy modes

### Public EVM payment

-   Public chain observers can inspect transaction data and contract
    events.
-   Sender, recipient, token and amount may be visible depending on the
    transaction.
-   This mode is transparent by design.

### Anoma shielded payment

-   Uses Anoma's supported shielded payment mechanism.
-   Do not claim perfect anonymity.
-   Deposits and withdrawals can expose public address and timing
    information.
-   Network/service metadata and operational infrastructure may have
    their own visibility.
-   Explain the privacy guarantees and assumptions from the exact
    SDK/protocol version.

### Zama confidential computation

-   FHE enables computation on encrypted values.
-   Encryption does not automatically hide all metadata, call timing,
    caller identity or public transaction outcomes.
-   Access control and decryption permissions must be explicit.
-   A public pass/fail outcome can leak information even when inputs
    remain encrypted.

## 3. Data classification

  -----------------------------------------------------------------------
  Data                    Classification          Handling
  ----------------------- ----------------------- -----------------------
  Public wallet address   Public/pseudonymous     Display only with user
                                                  context

  Public transaction hash Public                  Safe to link to
                                                  explorer

  Anoma keyring secret    Critical secret         Never log or send to
                                                  app backend

  Seed phrase/private key Critical secret         Never log, persist
                                                  server-side or expose
                                                  to analytics

  Anoma private activity  Sensitive               User-authorized access
                                                  only

  FHE encryption secret   Critical secret         Follow official client
                                                  storage guidance

  Confidential plaintext  Sensitive               Keep in authorized
  amount                                          client context; never
                                                  emit/log

  Payment request memo    Potentially sensitive   Avoid public onchain
                                                  plaintext

  Notification content    Potentially sensitive   Minimize
                                                  amount/recipient
                                                  details
  -----------------------------------------------------------------------

## 4. Threat model

Threat actors: - malicious website or injected script; - compromised
browser extension; - phishing recipient/payment link; - malicious or
mistaken user; - RPC/indexer provider observing public metadata; -
compromised application backend; - malicious transaction proposer; -
unauthorized contract caller; - replay or front-running actor; -
dependency or supply-chain compromise.

Assets: - user funds; - wallet keys and keyring secrets; - private
payment metadata; - FHE secrets and authorized plaintext; - payment
authorization state; - account identity associations.

## 5. Required controls

### Wallet and signing

-   User explicitly reviews recipient, amount, token, network and
    operation.
-   No hidden transaction signing.
-   No private key or seed phrase server storage.
-   Document embedded wallet provider trust and recovery assumptions.
-   Validate chain ID and contract addresses.

### Payment requests and links

-   Validate link schema and domain.
-   Use expiry and nonce/unique request ID.
-   Do not auto-execute after link open or QR scan.
-   Show resolved recipient and payment details.
-   Protect against replay and malformed payloads.

### Anoma

-   Keep keyring secrets and witness data out of logs.
-   Protect recovery material.
-   Handle proof/service errors safely.
-   Do not silently fall back to public transfers.
-   Disclose public deposit/withdrawal metadata.

### Zama

-   Use official encryption and decryption APIs.
-   Enforce ACL/decryption permissions.
-   Ensure FHE result gates the intended operation.
-   Test unauthorized decryption and replay.
-   Avoid plaintext events and telemetry.
-   Document observable outcomes and side channels.

### Application

-   Validate all inputs with schema validation.
-   Use CSP and secure headers where possible.
-   Avoid unsafe HTML rendering.
-   Pin dependencies and audit critical packages.
-   Rate-limit API endpoints.
-   Keep secrets out of repository and build logs.
-   Use `.env.example` with placeholders only.

## 6. Privacy review checklist

-   [ ] Every privacy claim maps to an implemented protocol property.
-   [ ] Public, shielded and confidential modes are clearly
    distinguished.
-   [ ] No private secrets appear in logs or analytics.
-   [ ] No unintended plaintext values appear in events.
-   [ ] Public outcomes and timing leakage are documented.
-   [ ] Deposit and withdrawal metadata exposure is explained.
-   [ ] Private activity is only visible to authorized users.
-   [ ] No silent fallback to public route.
-   [ ] Decryption ACL is tested.
-   [ ] Third-party services and data processing are documented.

## 7. Incident response

If a key, secret or confidential value is exposed: 1. Stop affected
operations. 2. Identify affected accounts and data. 3. Revoke or rotate
credentials where supported. 4. Notify affected users if applicable. 5.
Preserve non-sensitive forensic evidence. 6. Patch and test before
resuming. 7. Record incident and remediation.

## 8. Deployment warning

Hackathon testnet code is not automatically production-safe. Do not
handle meaningful user funds on mainnet until contracts, wallet
recovery, privacy assumptions and operational controls have been
independently reviewed.

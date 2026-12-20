# Architecture Notes

## Boundaries

- Anoma is the shielded payment rail for private transfers, shielded balances and deposit/withdrawal.
- Zama FHEVM is a separate confidential-computation rail for encrypted financial rules/values on BNB Smart Chain testnet.
- These are not interchangeable privacy mechanisms. Do not route one feature through both unless there is a documented reason.
- Public transfers remain conventional EVM token transfers.
- Notifications, indexing, user preferences and delivery scheduling may use off-chain services; settlement and authorization rules remain onchain where required.

## Wallet abstraction

The app consumes a `WalletAdapter`, not a provider-specific SDK directly. External and embedded adapters must share the same interface. Anoma keyring material is separate from the EVM wallet connection and must be protected independently.

## FHE rule

Do not use FHE as a label for encrypted database fields. A Zama feature must perform an actual computation over encrypted input/state and demonstrate the resulting authorization or decision without exposing the protected value.

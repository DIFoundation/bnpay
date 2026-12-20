# BNPay Integration Spikes

These are verification tasks, not completed integrations. Update each status only after recording reproducible evidence.

## A. AnomaPay

- [x] SDK package installed (@anomaorg/anoma-app-sdk 2.0.1)
- [x] SDK exports inspected
- [x] Browser-side WASM initialization successful
- [x] Next.js client component successfully initializes SDK
- [ ] Anoma backend access confirmed
- [ ] Anoma indexer access confirmed
- [ ] Envio endpoint access confirmed
- [ ] Keyring creation and recovery tested
- [ ] Shielded balance retrieval tested
- [ ] Private transfer tested
- [ ] Deposit and withdrawal tested
- [x] Confirm the current `@anomaorg/anoma-app-sdk` package installs under Node.js 22+ and this pnpm workspace.
- [x] Initialize `initWasm()` exactly once in a browser-only lifecycle.
- [ ] Confirm BNB Smart Chain is present in the SDK supported-chain list.
- [ ] Obtain/confirm access to the Anoma transfer backend, indexer and Envio GraphQL endpoint.
- [ ] Generate and restore a test keyring without sending key material to any server.
- [ ] Generate, encode, decode and validate a Pay Address.
- [ ] Complete a testnet deposit, shielded transfer and withdrawal using test assets.
- [ ] Record transaction IDs, SDK version, network and observed failure modes.

Important: the official Anoma simple-app guide says backend, indexer and Envio endpoint access is required. SDK installation alone is not an end-to-end integration.

## B. Zama FHEVM on BNB Smart Chain Testnet

- [ ] Run `forge soldeer install` inside `contracts/zama`.
- [ ] Run `forge build` and `forge test -vvv` against the local FHEVM mock environment.
- [ ] Read the current BSC testnet protocol addresses and SDK preset from official Zama docs.
- [ ] Confirm BNB testnet RPC and chain ID 97.
- [ ] Deploy the starter contract to BSC testnet using a dedicated test wallet.
- [ ] Integrate the Zama SDK input-encryption and authorized-decryption flow in the web app.
- [ ] Demonstrate at least one genuine encrypted computation, not merely encrypted storage.
- [ ] Record deployed address, transaction, compiler/tool versions and demo steps.

Important: the official Foundry template warns that its local FHEVM mock tests must not be pointed at a live testnet. Deploy with the deployment script and interact with the live deployment through the Zama SDK.

## C. Wallet architecture

- [ ] External wallet adapter: connect, chain switch, account change and disconnect.
- [ ] Embedded wallet provider: select provider only after reviewing key ownership, export/recovery, passkey support, custody/MPC model, fees and geographic availability.
- [ ] Confirm both adapters expose the same application-level `WalletAdapter` interface.
- [ ] Do not claim an embedded wallet is self-custodial until its key-control and recovery model has been verified.

## Exit criteria

An integration is `verified` only when a reproducible end-to-end flow works on the intended network and its evidence is added to `docs/STATUS.md`.

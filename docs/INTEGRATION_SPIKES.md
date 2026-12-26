# BNPay Integration Spikes

These are verification tasks, not completed integrations. Update each status only after recording reproducible evidence.

## A. AnomaPay

- [x] SDK package installed (@anomaorg/anoma-app-sdk 2.0.1)
- [x] SDK exports inspected
- [x] Browser-side WASM initialization successful
- [x] Next.js client component successfully initializes SDK
- [x] Anoma backend access confirmed — `pay.v2.prod.heliax.app` open since 2026-12-22
- [x] Anoma indexer access confirmed — `galileo.v2.prod.heliax.app` open since 2026-12-22
- [ ] Envio endpoint access confirmed
- [x] Keyring creation tested (`AnomaIdentity` derives a `UserKeyring` from an IKMF wallet signature via `createUserKeyringFromIkm`)
- [ ] Keyring recovery/export tested (keyring is memory-only today; re-derivation requires a new wallet signature)
- [x] Shielded balance retrieval implemented (`getAnomaBalances` in `packages/anoma/src/balances.ts`, decrypts resources client-side)
- [x] Private transfer implemented (`sendTransfer` in `packages/anoma/src/transfer.ts` + `ShieldedTransfer` UI on `/payments`); gated to BSC mainnet (chain 56), not yet exercised with real funds
- [ ] Deposit and withdrawal tested
- [x] Confirm the current `@anomaorg/anoma-app-sdk` package installs under Node.js 22+ and this pnpm workspace.
- [x] Initialize `initWasm()`/`initSdk()` exactly once in a browser-only lifecycle.
- [x] Confirm BNB Smart Chain is present in the SDK supported-chain list — BSC **mainnet** (chain 56) is enabled; BSC testnet is not (requested from AnomaPay).
- [x] ~~Obtain Anoma Pay backend, indexer and Envio credentials from Heliax~~ — resolved 2026-12-22: `pay.v2.prod.heliax.app` / `galileo.v2.prod.heliax.app` respond without credentials; the official client was ported into `packages/anoma`. See ADR-009 update.
- [x] Generate a test keyring without sending key material to any server (IKM derived client-side from wallet signature).
- [x] Generate and validate a Pay Address (`getPayAddressFromKeyring` + `isValidPayAddress`, QR display at `/receive`).
- [ ] Complete a deposit, shielded transfer and withdrawal — currently mainnet-only (chain 56), so this requires real funds; BSC testnet unsupported by Anoma config.
- [ ] Record transaction IDs, SDK version, network and observed failure modes.

Important: the official Anoma simple-app guide says backend, indexer and Envio endpoint access is required. SDK installation and local keyring/Pay Address generation alone are not an end-to-end integration.

## A.1 Anoma integration challenges (investigated 2026-12-21, updated 2026-12-22)

> Update 2026-12-22: the Heliax backend/indexer are now open
> (`pay.v2.prod.heliax.app`, `galileo.v2.prod.heliax.app`), and the
> official API client has been ported into `packages/anoma`. Shielded
> balance + transfer UI is live, gated to BSC mainnet (chain 56).
> The notes below remain accurate for the 2026-12-21 investigation.

- Service endpoints are credential-gated: docs reference `*.anoma.money`
  hosts that do not resolve; the SDK repo example uses
  `pay.prod.heliax.app` / `galileo.prod.heliax.app`, which respond but
  require Heliax-issued credentials (contact via BNB Chain Discord
  hackathon community — Telegram bot inactive).
- The published `@anomaorg/anoma-app-sdk` 2.0.1 does not export the
  `TransferBackendClient` / `IndexerClient` / `EnvioClient` HTTP clients
  described in the docs — they are absent from the public repo `src/`.
  Shielded transfers cannot be implemented against the public SDK alone.
- Keyring model: `createUserKeyringFromIkm` derives keys from arbitrary
  bytes; BNPay uses a wallet signature as IKM. Keyring is memory-only —
  recovery = re-signing with the same wallet (documented UX trade-off).
- Pay Address generation/validation works fully client-side; QR sharing
  is live. This satisfies the AnomaPay track's education/ease-of-use
  criteria without backend access.

## B. Zama FHEVM on BNB Smart Chain Testnet

- [x] Run `forge soldeer install` inside `contracts/zama`.
- [x] Run `forge build` and `forge test -vvv` against the local FHEVM mock environment (3/3 FHECounter tests pass, forge 1.5.1).
- [ ] Read the current BSC testnet protocol addresses and SDK preset from official Zama docs.
- [ ] Confirm BNB testnet RPC and chain ID 97 (chain preset is configured in the app; a dedicated RPC endpoint is not yet verified).
- [x] Deploy a contract to BSC testnet using a dedicated test wallet — `ConfidentialSpendingGuard` at `0x79d74E8799881524de20cc294744137Db840853f` (tx `0xa8ca00d630703e9027add721e2e3e6595fb97766bd011f431963e63ef4568299`, block 149682637, 2026-12-21).
- [x] Integrate the Zama SDK input-encryption and authorized-decryption flow in the web app (`@zama-fhe/react-sdk` 3.9.2: `ShieldForm`, `ConfidentialBalance`, `ConfidentialTransferForm` against cUSDCMock `0xbD875FBC6048461f703691793049Da082CeF9e78`).
- [ ] Demonstrate at least one genuine encrypted computation on testnet, not merely encrypted storage.
- [ ] Record deployed address, transaction, compiler/tool versions and demo steps.

Important: the official Foundry template warns that its local FHEVM mock tests must not be pointed at a live testnet. Deploy with the deployment script and interact with the live deployment through the Zama SDK.

## C. Wallet architecture

- [x] External wallet adapter (partial): wagmi injected connector connects, switches chain and disconnects on BNB testnet; the shared `WalletAdapter` interface in `packages/wallet` is not yet implemented against it.
- [ ] Embedded wallet provider: select provider only after reviewing key ownership, export/recovery, passkey support, custody/MPC model, fees and geographic availability.
- [ ] Confirm both adapters expose the same application-level `WalletAdapter` interface.
- [ ] Do not claim an embedded wallet is self-custodial until its key-control and recovery model has been verified.

## Exit criteria

An integration is `verified` only when a reproducible end-to-end flow works on the intended network and its evidence is added to `docs/STATUS.md`.

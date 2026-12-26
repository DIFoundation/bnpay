// Deployed contract addresses. BSC testnet unless noted otherwise.
// ConfidentialSpendingGuard deployed 2026-12-21.
// Tx: 0xa8ca00d630703e9027add721e2e3e6595fb97766bd011f431963e63ef4568299
export const SPENDING_GUARD_ADDRESS =
  "0x79d74E8799881524de20cc294744137Db840853f" as const;

// Chain Anoma shielded transfers are enabled on. Anoma's open backend
// currently only lists mainnet chains, so this defaults to BSC mainnet
// (56). Set NEXT_PUBLIC_ANOMA_CHAIN_ID if Anoma adds testnet support.
export const ANOMA_CHAIN_ID = Number(
  process.env.NEXT_PUBLIC_ANOMA_CHAIN_ID ?? 56,
);

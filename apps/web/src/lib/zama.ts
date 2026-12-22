import { createConfig } from "@zama-fhe/react-sdk/wagmi";
import { bscTestnet } from "@zama-fhe/sdk/chains";
import { web } from "@zama-fhe/sdk/web";

import { wagmiConfig } from "@/lib/wagmi";

export const zamaConfig = createConfig({
  chains: [bscTestnet],
  relayers: {
    [bscTestnet.id]: web(),
  },
  wagmiConfig,
});

// ConfidentialSpendingGuard deployed to BSC testnet 2026-12-21.
// Tx: 0xa8ca00d630703e9027add721e2e3e6595fb97766bd011f431963e63ef4568299
export const SPENDING_GUARD_ADDRESS =
  "0x79d74E8799881524de20cc294744137Db840853f" as const;

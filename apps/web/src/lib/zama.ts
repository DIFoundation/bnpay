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

export { SPENDING_GUARD_ADDRESS } from "@/lib/contracts";

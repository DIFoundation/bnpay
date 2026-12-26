import type { Hex } from "viem";
import type { PublicClient } from "viem";
import type { Address } from "viem";

// ActivityRegistry v9 deployed to BSC testnet 2026-12-25 — activity log
// plus a trusted requestWriter (the PaymentRequest contract) so request
// payments log both sides' activity inside the same transaction.
// Tx: 0x50fb81cf49f3710d843807c67ed4ebf74919162f689cecdf47db3f83b4ee20a7
export const ACTIVITY_REGISTRY_ADDRESS =
  "0x692050a31F0E5bF3C11f4e1C013AF86C9d4a7575" as const;

export const ACTIVITY_REGISTRY_ABI = [
  {
    type: "function",
    name: "activityCount",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getActivity",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "out",
        type: "tuple[]",
        components: [
          { name: "id", type: "uint256" },
          { name: "user", type: "address" },
          { name: "kind", type: "uint8" },
          { name: "refId", type: "bytes32" },
          { name: "counterparty", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "privacy", type: "uint8" },
          { name: "incoming", type: "bool" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "record",
    stateMutability: "nonpayable",
    inputs: [
      { name: "kind", type: "uint8" },
      { name: "refId", type: "bytes32" },
      { name: "counterparty", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "privacy", type: "uint8" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordPair",
    stateMutability: "nonpayable",
    inputs: [
      { name: "kind", type: "uint8" },
      { name: "refId", type: "bytes32" },
      { name: "counterparty", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "privacy", type: "uint8" },
    ],
    outputs: [],
  },
] as const;

export const REGISTRY_KIND = {
  PUBLIC_TRANSFER: 0,
  CONFIDENTIAL_TRANSFER: 1,
  SPENDING_LIMIT: 2,
  SPENDING_CHECK: 3,
  OTHER: 4,
} as const;

export const REGISTRY_PRIVACY = { PUBLIC: 0, CONFIDENTIAL: 1 } as const;

export interface RegistryEntry {
  id: bigint;
  user: Address;
  kind: number;
  refId: Hex;
  counterparty: Address;
  amount: bigint;
  privacy: number;
  incoming: boolean;
  timestamp: bigint;
}

export async function fetchRegistryActivity(
  publicClient: PublicClient,
  address: Address,
): Promise<RegistryEntry[]> {
  const count = (await publicClient.readContract({
    address: ACTIVITY_REGISTRY_ADDRESS,
    abi: ACTIVITY_REGISTRY_ABI,
    functionName: "activityCount",
    args: [address],
  })) as bigint;

  if (count === 0n) return [];

  const entries = (await publicClient.readContract({
    address: ACTIVITY_REGISTRY_ADDRESS,
    abi: ACTIVITY_REGISTRY_ABI,
    functionName: "getActivity",
    args: [address, 0n, count > 100n ? 100n : count],
  })) as RegistryEntry[];

  return entries;
}

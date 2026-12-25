import { keccak256, stringToBytes, type Hex } from "viem";
import type { PublicClient } from "viem";
import type { Address } from "viem";

// ActivityRegistry v6 deployed to BSC testnet 2026-12-22 (adds onchain
// payment-request records: createRequest/attachPayer/getRequest/
// getUserRequests/getPayerRequests — no localStorage needed).
// Tx: 0xb6f88e0a6d7f0b1d06dd1683864b1ab024dbff48cbcb983caaa2fc2aaf5995ef
export const ACTIVITY_REGISTRY_ADDRESS =
  "0xc88229Ab87658823580E500aA4E4d5b48c10a604" as const;

export const REQUEST_STATUS = {
  PENDING: 1,
  PAID: 2,
  CANCELLED: 3,
} as const;

export const REQUEST_STATUS_LABELS: Record<number, string> = {
  0: "Unknown",
  1: "Pending",
  2: "Paid",
  3: "Cancelled",
};

/** Deterministic bytes32 key for a payment request's string requestId. */
export function requestIdKey(requestId: string): Hex {
  return keccak256(stringToBytes(requestId));
}

export async function readRequestStatus(
  publicClient: PublicClient,
  requestId: string,
): Promise<number> {
  return (await publicClient.readContract({
    address: ACTIVITY_REGISTRY_ADDRESS,
    abi: ACTIVITY_REGISTRY_ABI,
    functionName: "requestStatus",
    args: [requestIdKey(requestId)],
  })) as number;
}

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
    name: "createRequest",
    stateMutability: "nonpayable",
    inputs: [
      { name: "requestId", type: "bytes32" },
      { name: "amount", type: "uint256" },
      { name: "tokenKind", type: "uint8" },
      { name: "expiresAt", type: "uint256" },
      { name: "payload", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "attachPayer",
    stateMutability: "nonpayable",
    inputs: [{ name: "requestId", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getRequest",
    stateMutability: "view",
    inputs: [{ name: "requestId", type: "bytes32" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id", type: "bytes32" },
          { name: "requester", type: "address" },
          { name: "payer", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "tokenKind", type: "uint8" },
          { name: "expiresAt", type: "uint256" },
          { name: "status", type: "uint8" },
          { name: "createdAt", type: "uint256" },
          { name: "payload", type: "bytes" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "getUserRequests",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes32[]" }],
  },
  {
    type: "function",
    name: "getPayerRequests",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes32[]" }],
  },
  {
    type: "function",
    name: "requestStatus",
    stateMutability: "view",
    inputs: [{ name: "", type: "bytes32" }],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "setRequestStatus",
    stateMutability: "nonpayable",
    inputs: [
      { name: "requestId", type: "bytes32" },
      { name: "status", type: "uint8" },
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

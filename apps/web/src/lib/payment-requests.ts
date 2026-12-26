import { keccak256, stringToBytes, type Hex } from "viem";

// PaymentRequest deployed to BSC testnet 2026-12-25 — dedicated contract
// for the payment-request lifecycle. payPublic() settles public requests
// atomically (transferFrom + paid status in one tx); markPaid() is
// requester-confirm or attached-payer-with-tx-hash. Activity entries for
// both parties are written to the linked ActivityRegistry in the same tx.
// Tx: 0x9d3252e8f4e455f7549597cd1704e8af666083912f90fc61ee5201ecc20da264
export const PAYMENT_REQUEST_ADDRESS =
  "0x87A94A576e001FC44A206c75841551ba72593320" as const;

// Mirrors PaymentRequest.RequestStatus enum (NONE, PENDING, PAID, CANCELLED).
export const REQUEST_STATUS = {
  NONE: 0,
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

// Mirrors PaymentRequest.TokenKind enum (PUBLIC, CONFIDENTIAL).
export const REQUEST_TOKEN_KIND = { PUBLIC: 0, CONFIDENTIAL: 1 } as const;

/** Deterministic bytes32 key for a payment request's string requestId. */
export function requestIdKey(requestId: string): Hex {
  return keccak256(stringToBytes(requestId));
}

export const PAYMENT_REQUEST_ABI = [
  {
    type: "function",
    name: "requestStatus",
    stateMutability: "view",
    inputs: [{ name: "", type: "bytes32" }],
    outputs: [{ name: "", type: "uint8" }],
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
    name: "payPublic",
    stateMutability: "nonpayable",
    inputs: [
      { name: "requestId", type: "bytes32" },
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "activityRegistry",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "markPaid",
    stateMutability: "nonpayable",
    inputs: [
      { name: "requestId", type: "bytes32" },
      { name: "paymentTx", type: "bytes32" },
    ],
    outputs: [],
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
          { name: "paidBy", type: "address" },
          { name: "paidTx", type: "bytes32" },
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
] as const;

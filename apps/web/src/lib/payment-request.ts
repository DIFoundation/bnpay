import { isAddress, verifyMessage } from "viem";

export const PAYMENT_REQUEST_SCHEMA = "onchain-finance:payment:v1";
export const BNB_TESTNET_CHAIN_ID = 97;

export const CONFIDENTIAL_USDC =
  "0xbD875FBC6048461f703691793049Da082CeF9e78" as const;

export const PUBLIC_USDC =
  "0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC" as const;

export const SUPPORTED_REQUEST_TOKENS = [
  CONFIDENTIAL_USDC,
  PUBLIC_USDC,
] as const;

export const PAYMENT_TOKEN_DECIMALS = 6;

export interface UnsignedPaymentRequest {
  schema: typeof PAYMENT_REQUEST_SCHEMA;
  chainId: number;
  requestId: string;
  recipient: `0x${string}`;
  token: `0x${string}`;
  amount?: string;
  /** Optional note shown to the payer (max 280 chars). */
  message?: string;
  expiresAt: number;
}

export interface PaymentRequest extends UnsignedPaymentRequest {
  signature: `0x${string}`;
}

export function getPaymentRequestMessage(
  request: UnsignedPaymentRequest,
): string {
  return [
    "BNPay Payment Request",
    "",
    "Sign this message to authenticate a payment request.",
    "This signature does not authorize or execute a payment.",
    "",
    `Schema: ${request.schema}`,
    `Chain ID: ${request.chainId}`,
    `Request ID: ${request.requestId}`,
    `Recipient: ${request.recipient}`,
    `Token: ${request.token}`,
    `Amount: ${request.amount ?? "ANY"}`,
    // Only appended when present so requests without a message keep the
    // original signing format.
    ...(request.message ? [`Message: ${request.message}`] : []),
    `Expires At: ${request.expiresAt}`,
  ].join("\n");
}

export function validatePaymentRequest(
  value: unknown,
):
  | { valid: true; request: PaymentRequest }
  | { valid: false; error: string } {
  if (!value || typeof value !== "object") {
    return { valid: false, error: "Invalid payment request." };
  }

  const data = value as Record<string, unknown>;

  if (data.schema !== PAYMENT_REQUEST_SCHEMA) {
    return { valid: false, error: "Unsupported payment-request format." };
  }

  if (data.chainId !== BNB_TESTNET_CHAIN_ID) {
    return {
      valid: false,
      error: "This request is not for BNB Smart Chain Testnet.",
    };
  }

  if (
    typeof data.requestId !== "string" ||
    data.requestId.length < 10 ||
    data.requestId.length > 100
  ) {
    return { valid: false, error: "Invalid request ID." };
  }

  if (
    typeof data.recipient !== "string" ||
    !isAddress(data.recipient)
  ) {
    return { valid: false, error: "Invalid recipient address." };
  }

  if (
    typeof data.token !== "string" ||
    !isAddress(data.token) ||
    !SUPPORTED_REQUEST_TOKENS.some(
      (t) => t.toLowerCase() === data.token!.toString().toLowerCase(),
    )
  ) {
    return { valid: false, error: "Unsupported payment token." };
  }

  if (
    data.amount !== undefined &&
    (
      typeof data.amount !== "string" ||
      !/^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(data.amount) ||
      !Number.isFinite(Number(data.amount)) ||
      Number(data.amount) <= 0
    )
  ) {
    return { valid: false, error: "Invalid payment amount." };
  }

  if (
    data.message !== undefined &&
    (typeof data.message !== "string" || data.message.length > 280)
  ) {
    return { valid: false, error: "Invalid request message." };
  }

  if (
    typeof data.expiresAt !== "number" ||
    !Number.isSafeInteger(data.expiresAt) ||
    data.expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    return {
      valid: false,
      error: "This payment request has expired or has an invalid expiry.",
    };
  }

  if (
    typeof data.signature !== "string" ||
    !/^0x[0-9a-fA-F]{130}$/.test(data.signature)
  ) {
    return {
      valid: false,
      error: "This payment request is unsigned or has an invalid signature.",
    };
  }

  return {
    valid: true,
    request: {
      schema: PAYMENT_REQUEST_SCHEMA,
      chainId: BNB_TESTNET_CHAIN_ID,
      requestId: data.requestId,
      recipient: data.recipient as `0x${string}`,
      token: data.token as `0x${string}`,
      ...(data.amount !== undefined
        ? { amount: data.amount as string }
        : {}),
      ...(typeof data.message === "string" && data.message.length > 0
        ? { message: data.message }
        : {}),
      expiresAt: data.expiresAt,
      signature: data.signature as `0x${string}`,
    },
  };
}

export async function verifyPaymentRequest(
  request: PaymentRequest,
): Promise<boolean> {
  const { signature, ...unsignedRequest } = request;

  return verifyMessage({
    address: request.recipient,
    message: getPaymentRequestMessage(unsignedRequest),
    signature,
  });
}

export function encodePaymentRequest(request: PaymentRequest): string {
  return btoa(JSON.stringify(request))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodePaymentRequest(encoded: string): unknown {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    "=",
  );

  return JSON.parse(atob(padded));
}

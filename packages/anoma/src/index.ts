/**
 * Anoma integration boundary.
 * Initialize the Anoma WASM SDK only in a browser/client context.
 * Never expose serialized keyrings or private key material to a server.
 */
import {
  createUserKeyringFromIkm,
  getPayAddressFromKeyring,
  initSdk,
  isValidPayAddress,
  type UserKeyring,
} from "@anomaorg/anoma-app-sdk";
import { hexToBytes } from "viem";

export type AnomaIntegrationStatus =
  | "not_configured"
  | "configured"
  | "ready"
  | "error";

export interface AnomaIdentity {
  keyring: UserKeyring;
  payAddress: string;
}

const ANOMA_KEYRING_SALT = "anoma-pay:keyring-seed";

let sdkInitialization: ReturnType<typeof initSdk> | null = null;

/** Initialize the Anoma WASM SDK exactly once (browser-only). */
export function initializeAnomaSdk() {
  sdkInitialization ??= initSdk();
  return sdkInitialization;
}

/**
 * Derive an Anoma identity (keyring + Pay Address) from a wallet signature.
 * The signature bytes are used directly as the IKM — the key material never
 * leaves the client and is held in memory only.
 */
export function deriveAnomaIdentity(signature: `0x${string}`): AnomaIdentity {
  const ikm = new Uint8Array(hexToBytes(signature));
  const keyring = createUserKeyringFromIkm(ikm, ANOMA_KEYRING_SALT);
  const payAddress = getPayAddressFromKeyring(keyring);

  if (!isValidPayAddress(payAddress)) {
    throw new Error("The SDK returned an invalid Anoma Pay Address.");
  }

  return { keyring, payAddress };
}

export * from "./anoma-api";
export * from "./transfer";
export * from "./balances";

export { isValidPayAddress } from "@anomaorg/anoma-app-sdk";

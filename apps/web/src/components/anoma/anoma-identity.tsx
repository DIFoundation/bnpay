
"use client";

import { useState } from "react";
import {
  createUserKeyringFromIkm,
  getPayAddressFromKeyring,
  initSdk,
  isValidPayAddress,
  type UserKeyring,
} from "@anomaorg/anoma-app-sdk";
import { hexToBytes, type Address } from "viem";
import {
  useAccount,
  useChainId,
  useSignMessage,
} from "wagmi";
import { QRCodeSVG } from "qrcode.react";

const BNB_TESTNET_CHAIN_ID = 97;
const ANOMA_KEYRING_SALT = "anoma-pay:keyring-seed";

let sdkInitialization: ReturnType<typeof initSdk> | null = null;

function initializeAnomaSdk() {
  sdkInitialization ??= initSdk();
  return sdkInitialization;
}

interface AnomaIdentity {
  keyring: UserKeyring;
  payAddress: string;
  walletAddress: string;
  chainId: number;
}

export function AnomaIdentity() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  return (
    <AnomaIdentityContent
      key={`${address?.toLowerCase() ?? ""}:${chainId}`}
      address={address}
      isConnected={isConnected}
      chainId={chainId}
    />
  );
}

function AnomaIdentityContent({
  address,
  isConnected,
  chainId,
}: {
  address: Address | undefined;
  isConnected: boolean;
  chainId: number;
}) {
  const { signMessageAsync } = useSignMessage();
  const [identity, setIdentity] = useState<AnomaIdentity | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;

  const createIdentity = async () => {
    if (!address || !isConnected || !isCorrectNetwork) return;

    setIsCreating(true);
    setError(null);

    try {
      await initializeAnomaSdk();

      const message = [
        "BNPay Anoma Identity Derivation",
        "",
        "I authorize BNPay to derive my Anoma Pay identity from this wallet signature.",
        "",
        `Wallet: ${address}`,
        `Chain ID: ${BNB_TESTNET_CHAIN_ID}`,
        "Purpose: Anoma Pay key derivation only.",
        "This signature does not authorize a blockchain transaction or token transfer.",
      ].join("\n");

      const signature = await signMessageAsync({ message });

      const ikm = new Uint8Array(hexToBytes(signature));

      const keyring = createUserKeyringFromIkm(
        ikm,
        ANOMA_KEYRING_SALT,
      );

      const payAddress = getPayAddressFromKeyring(keyring);

      if (!isValidPayAddress(payAddress)) {
        throw new Error("The SDK returned an invalid Anoma Pay Address.");
      }

      setIdentity({
        keyring,
        payAddress,
        walletAddress: address,
        chainId,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your Anoma identity.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const copyPayAddress = async () => {
    if (!identity) return;

    try {
      await navigator.clipboard.writeText(identity.payAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the Pay Address.");
    }
  };

  const identityIsCurrent =
    identity?.walletAddress.toLowerCase() === address?.toLowerCase() &&
    identity?.chainId === chainId;

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <span className="text-lg font-semibold">A</span>
          </div>

          <div>
            <h2 className="text-base font-semibold text-neutral-950">
              Anoma private identity
            </h2>
            <p className="text-xs text-neutral-500">
              Your separate shielded payment address
            </p>
          </div>
        </div>
      </div>

      {!isConnected || !address ? (
        <div className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-600">
          Connect your wallet to create an Anoma identity.
        </div>
      ) : !isCorrectNetwork ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Switch your wallet to BNB Smart Chain Testnet to continue.
        </div>
      ) : identity && identityIsCurrent ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-sm font-medium text-emerald-800">
              Anoma identity created
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Your Pay Address has been generated and validated locally.
            </p>
          </div>

          <div className="flex justify-center rounded-xl border border-neutral-100 bg-white p-5">
            <QRCodeSVG
              value={identity.payAddress}
              size={180}
              level="M"
              includeMargin
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-500">
              ANOMA PAY ADDRESS
            </label>

            <div className="break-all rounded-xl bg-neutral-50 p-3 font-mono text-xs leading-6 text-neutral-800">
              {identity.payAddress}
            </div>
          </div>

          <button
            type="button"
            onClick={copyPayAddress}
            className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            {copied ? "Copied" : "Copy Anoma Pay Address"}
          </button>

          <button
            type="button"
            onClick={() => setIdentity(null)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            Lock identity
          </button>

          <p className="text-xs leading-5 text-neutral-500">
            Your keyring is held in memory only. Locking the identity removes
            it from this component. Sign again with the same wallet to
            recreate it.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-neutral-600">
            Create a separate Anoma identity using your connected wallet.
            BNPay will request a message signature to derive your private
            Anoma keys.
          </p>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-xs font-medium text-neutral-700">
              What you are authorizing
            </p>
            <p className="mt-1 text-xs leading-5 text-neutral-500">
              Identity derivation only. This is not a payment transaction
              and does not transfer tokens.
            </p>
          </div>

          <button
            type="button"
            onClick={createIdentity}
            disabled={isCreating}
            className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? "Creating Anoma identity..." : "Create Anoma identity"}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
    </section>
  );
}

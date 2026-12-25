"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAccount, useSignMessage, useWriteContract } from "wagmi";
import { parseUnits, stringToHex } from "viem";
import { Copy, QrCode, Share2 } from "lucide-react";
import {
  ACTIVITY_REGISTRY_ABI,
  ACTIVITY_REGISTRY_ADDRESS,
  REQUEST_STATUS,
  requestIdKey,
} from "@/lib/activity-registry";
import {
  BNB_TESTNET_CHAIN_ID,
  CONFIDENTIAL_USDC,
  PUBLIC_USDC,
  encodePaymentRequest,
  getPaymentRequestMessage,
  PAYMENT_REQUEST_SCHEMA,
  verifyPaymentRequest,
  type PaymentRequest,
  type UnsignedPaymentRequest,
} from "@/lib/payment-request";

const EXPIRY_OPTIONS = [
  { label: "1 hour", seconds: 60 * 60 },
  { label: "24 hours", seconds: 24 * 60 * 60 },
  { label: "7 days", seconds: 7 * 24 * 60 * 60 },
];

export function PaymentRequestForm() {
  const { address, isConnected, chainId } = useAccount();
  const { signMessageAsync, isPending } = useSignMessage();
  const { writeContractAsync } = useWriteContract();

  const [amount, setAmount] = useState("");
  const [expiry, setExpiry] = useState("86400");
  const [tokenKind, setTokenKind] = useState<"confidential" | "public">(
    "confidential",
  );
  const [requestUrl, setRequestUrl] = useState("");
  const [activeRequestId, setActiveRequestId] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function generateRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setRequestUrl("");
    setCopied(false);

    if (!isConnected || !address) {
      setError("Connect your wallet before creating a payment request.");
      return;
    }

    if (chainId !== BNB_TESTNET_CHAIN_ID) {
      setError("Switch to BNB Smart Chain Testnet first.");
      return;
    }

    const cleanAmount = amount.trim();

    if (
      cleanAmount &&
      (
        !/^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(cleanAmount) ||
        !Number.isFinite(Number(cleanAmount)) ||
        Number(cleanAmount) <= 0
      )
    ) {
      setError("Enter a valid amount with no more than 6 decimal places.");
      return;
    }

    const expirySeconds = Number(expiry);

    if (!EXPIRY_OPTIONS.some((option) => option.seconds === expirySeconds)) {
      setError("Select a valid expiry period.");
      return;
    }

    const unsignedRequest: UnsignedPaymentRequest = {
      schema: PAYMENT_REQUEST_SCHEMA,
      chainId: BNB_TESTNET_CHAIN_ID,
      requestId: crypto.randomUUID(),
      recipient: address,
      token:
        tokenKind === "public" ? PUBLIC_USDC : CONFIDENTIAL_USDC,
      ...(cleanAmount ? { amount: cleanAmount } : {}),
      expiresAt: Math.floor(Date.now() / 1000) + expirySeconds,
    };

    try {
      const message = getPaymentRequestMessage(unsignedRequest);

      const signature = await signMessageAsync({
        account: address,
        message,
      });

      const signedRequest: PaymentRequest = {
        ...unsignedRequest,
        signature,
      };

      // Confirm that the connected recipient wallet actually signed it.
      const isValid = await verifyPaymentRequest(signedRequest);

      if (!isValid) {
        setError(
          "The wallet signature could not be verified. Please try again.",
        );
        return;
      }

      const encoded = encodePaymentRequest(signedRequest);
      const url = `${window.location.origin}/pay?request=${encoded}`;

      setRequestUrl(url);
      setActiveRequestId(signedRequest.requestId);


      // Best-effort: record the request onchain (visible to both sides).
      void writeContractAsync({
        address: ACTIVITY_REGISTRY_ADDRESS,
        abi: ACTIVITY_REGISTRY_ABI,
        functionName: "createRequest",
        args: [
          requestIdKey(signedRequest.requestId),
          cleanAmount ? parseUnits(cleanAmount, 6) : 0n,
          tokenKind === "public" ? 0 : 1,
          BigInt(unsignedRequest.expiresAt),
          stringToHex(encoded),
        ],
      }).catch(() => {});
    } catch (err) {
      if (err instanceof Error && err.name === "UserRejectedRequestError") {
        setError("You cancelled the wallet signature.");
      } else {
        setError(
          "Could not sign the payment request. Please try again.",
        );
      }
    }
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(requestUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the request link. Please copy it from the field.");
    }
  }

  async function shareRequest() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "BNPay payment request",
          text: "You have received a confidential payment request.",
          url: requestUrl,
        });
      } else {
        await copyRequest();
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError("Sharing failed. You can copy the request link instead.");
      }
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
          <QrCode size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-zinc-950">
            Create a payment request
          </h2>
          <p className="mt-1 text-sm leading-6 text-zinc-500">
            Request cUSDCMock from another wallet with an authenticated
            BNPay link and QR code.
          </p>
        </div>
      </div>

      <form onSubmit={generateRequest} className="mt-5 space-y-4">
        <div>
          <p className="mb-2 text-sm font-medium text-zinc-700">
            Requesting payment to
          </p>
          <p className="rounded-xl bg-zinc-50 px-4 py-3 font-mono text-xs break-all text-zinc-700">
            {address}
          </p>
          <p className="mt-1.5 text-xs text-zinc-400">
            This is your connected wallet — the payer will send to this
            address. Recorded onchain so both sides can see the request.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-zinc-700">
            Payment type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["confidential", "Confidential (cUSDC)"],
                ["public", "Public (USDC)"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTokenKind(value)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  tokenKind === value
                    ? "border-zinc-900 bg-zinc-950 text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="request-amount"
            className="mb-2 block text-sm font-medium text-zinc-700"
          >
            Requested amount (optional)
          </label>

          <div className="flex items-center rounded-xl border border-zinc-200 focus-within:border-zinc-500">
            <input
              id="request-amount"
              type="number"
              min="0.000001"
              step="0.000001"
              inputMode="decimal"
              placeholder="Any amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none"
            />

            <span className="px-4 text-sm font-medium text-zinc-500">
              cUSDC
            </span>
          </div>

          <p className="mt-1.5 text-xs text-zinc-400">
            Leave blank if the payer should choose the amount.
          </p>
        </div>

        <div>
          <label
            htmlFor="request-expiry"
            className="mb-2 block text-sm font-medium text-zinc-700"
          >
            Request expires in
          </label>

          <select
            id="request-expiry"
            value={expiry}
            onChange={(event) => setExpiry(event.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-500"
          >
            {EXPIRY_OPTIONS.map((option) => (
              <option key={option.seconds} value={option.seconds}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={
            !isConnected ||
            chainId !== BNB_TESTNET_CHAIN_ID ||
            isPending
          }
          className="w-full rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Waiting for wallet signature..." : "Sign and create request"}
        </button>

        <p className="text-xs leading-5 text-zinc-400">
          Your wallet will ask you to sign a message. This does not send
          a transaction or authorize a payment.
        </p>
      </form>

      {!isConnected && (
        <p className="mt-3 text-sm text-amber-700">
          Connect your wallet to create a request.
        </p>
      )}

      {isConnected && chainId !== BNB_TESTNET_CHAIN_ID && (
        <p className="mt-3 text-sm text-amber-700">
          Switch to BNB Smart Chain Testnet.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {requestUrl && (
        <div className="mt-6 border-t border-zinc-100 pt-5">
          <div className="flex flex-col items-center text-center">
            <QRCodeSVG
              value={requestUrl}
              size={220}
              level="M"
              marginSize={2}
              title="BNPay signed confidential payment request"
            />

            <p className="mt-4 font-semibold text-zinc-950">
              Your signed payment request is ready
            </p>

            <p className="mt-1 text-sm text-zinc-500">
              The payer can scan this QR code or open the link below.
            </p>
          </div>

          <div className="mt-4 rounded-xl bg-zinc-50 p-3">
            <p className="break-all text-xs leading-5 text-zinc-600">
              {requestUrl}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyRequest}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <Copy size={15} />
                {copied ? "Copied" : "Copy link"}
              </button>

              <button
                type="button"
                onClick={shareRequest}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-semibold text-zinc-700"
              >
                <Share2 size={15} />
                Share
              </button>
            </div>

            {activeRequestId && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await writeContractAsync({
                      address: ACTIVITY_REGISTRY_ADDRESS,
                      abi: ACTIVITY_REGISTRY_ABI,
                      functionName: "setRequestStatus",
                      args: [
                        requestIdKey(activeRequestId),
                        REQUEST_STATUS.CANCELLED,
                      ],
                    });
                    setRequestUrl("");
                    setActiveRequestId("");
                  } catch {
                    setError("Could not cancel the request onchain.");
                  }
                }}
                className="mt-2 w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
              >
                Cancel request
              </button>
            )}
          </div>

          <p className="mt-3 text-xs leading-5 text-zinc-400">
            This request has been signed by the recipient wallet. It is
            not a blockchain payment or a reservation of funds. Anyone
            with the link can view it.
          </p>
        </div>
      )}
    </section>
  );
}

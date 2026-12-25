"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { usePublicClient, useAccount, useWriteContract } from "wagmi";
import { ConfidentialTransferForm } from "@/components/zama/confidential-transfer-form";
import { PublicTransferForm } from "@/components/payments/public-transfer-form";
import { PUBLIC_USDC } from "@/lib/payment-request";
import {
  ACTIVITY_REGISTRY_ABI,
  ACTIVITY_REGISTRY_ADDRESS,
  REQUEST_STATUS,
  REQUEST_STATUS_LABELS,
  requestIdKey,
} from "@/lib/activity-registry";
import {
  decodePaymentRequest,
  validatePaymentRequest,
  verifyPaymentRequest,
  type PaymentRequest,
} from "@/lib/payment-request";

export function PaymentRequestReview({
  encodedRequest,
}: {
  encodedRequest: string;
}) {
  const [verification, setVerification] = useState<{
    request: PaymentRequest;
    status: "verified" | "invalid";
  } | null>(null);

  const result = useMemo(() => {
    try {
      return validatePaymentRequest(decodePaymentRequest(encodedRequest));
    } catch {
      return { valid: false as const, error: "The payment request could not be read." };
    }
  }, [encodedRequest]);

  const request = result.valid ? result.request : null;

  useEffect(() => {
    if (!request) return;

    let cancelled = false;

    verifyPaymentRequest(request)
      .then((verified) => {
        if (!cancelled) {
          setVerification({
            request,
            status: verified ? "verified" : "invalid",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setVerification({ request, status: "invalid" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [request]);

  const signatureStatus = !request
    ? "idle"
    : verification?.request === request
      ? verification.status
      : "verifying";

  const { address: payerAddress } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const [requestStatus, setRequestStatus] = useState<number | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Read onchain request status (informational only).
  useEffect(() => {
    if (!request || !publicClient) return;
    let cancelled = false;
    publicClient
      .readContract({
        address: ACTIVITY_REGISTRY_ADDRESS,
        abi: ACTIVITY_REGISTRY_ABI,
        functionName: "requestStatus",
        args: [requestIdKey(request.requestId)],
      })
      .then((s) => {
        if (!cancelled) setRequestStatus(Number(s));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [request, publicClient]);

  async function markRequestPaid() {
    if (!request) return;
    try {
      await writeContractAsync({
        address: ACTIVITY_REGISTRY_ADDRESS,
        abi: ACTIVITY_REGISTRY_ABI,
        functionName: "setRequestStatus",
        args: [requestIdKey(request.requestId), REQUEST_STATUS.PAID],
      });
      setRequestStatus(REQUEST_STATUS.PAID);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Failed to update status.");
    }
  }

  if (!result.valid) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 font-semibold text-red-800">
          <AlertTriangle size={19} />
          Invalid payment request
        </div>
        <p className="mt-2 text-sm leading-6 text-red-700">
          {result.error}
        </p>
        <p className="mt-3 text-xs text-red-600">
          Ask the sender to generate a new payment request.
        </p>
      </section>
    );
  }

  if (!request) {
    return null;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-emerald-700" size={21} />
          <h2 className="font-semibold text-zinc-950">
            Payment request details
          </h2>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-zinc-500">Recipient</p>
            <p className="mt-1 break-all font-mono text-sm text-zinc-900">
              {request.recipient}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-zinc-500">Token</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {request.token.toLowerCase() === PUBLIC_USDC.toLowerCase()
                  ? "USDCMock (public)"
                  : "cUSDCMock (confidential)"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Network</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                BNB Smart Chain Testnet
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Requested amount</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {request.amount ? `${request.amount} cUSDC` : "Any amount"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Expires</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {new Date(request.expiresAt * 1000).toLocaleString()}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-500">Request ID</p>
            <p className="mt-1 break-all font-mono text-xs text-zinc-500">
              {request.requestId}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-zinc-500">Request status</p>
              <p className="mt-0.5 text-sm font-semibold text-zinc-900">
                {requestStatus === null
                  ? "Unknown"
                  : REQUEST_STATUS_LABELS[requestStatus] ?? "Unknown"}
                {requestStatus === 0 || requestStatus === null
                  ? " (untracked)"
                  : ""}
              </p>
            </div>
            {requestStatus !== REQUEST_STATUS.PAID &&
              requestStatus !== REQUEST_STATUS.CANCELLED && (
                <button
                  type="button"
                  onClick={markRequestPaid}
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Mark as paid
                </button>
              )}
          </div>
          {statusError && (
            <p className="text-xs text-red-600">{statusError}</p>
          )}
        </div>
      </section>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-900">
          Check before you send
        </p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          Verify the recipient address and amount. This request is shared
          data, not a cryptographic proof of the recipient&apos;s identity.
          The transfer below requires your explicit wallet authorization.
        </p>
      </div>

      {signatureStatus === "verifying" && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
          Verifying the requester&apos;s signature...
        </div>
      )}

      {signatureStatus === "invalid" && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-red-800">
            <AlertTriangle size={19} />
            Signature verification failed
          </div>
          <p className="mt-2 text-sm leading-6 text-red-700">
            This payment request was not signed by the listed recipient, or
            its contents were modified after signing. Do not send funds.
          </p>
          <p className="mt-3 text-xs text-red-600">
            Ask the sender to generate a new payment request.
          </p>
        </section>
      )}

      {signatureStatus === "verified" && payerAddress && (
        <VerifiedTracker request={request} />
      )}

      {signatureStatus === "verified" && (
        <>
          {request.token.toLowerCase() === PUBLIC_USDC.toLowerCase() ? (
            <PublicTransferForm
              initialRecipient={request.recipient}
              initialAmount={request.amount ?? ""}
              amountLocked={Boolean(request.amount)}
              recipientLocked
              onSuccess={() => void markRequestPaid()}
            />
          ) : (
            <ConfidentialTransferForm
              initialRecipient={request.recipient}
              initialAmount={request.amount ?? ""}
              amountLocked={Boolean(request.amount)}
              recipientLocked
              onSuccess={() => void markRequestPaid()}
            />
          )}

          <p className="text-center text-xs leading-5 text-zinc-400">
            Signature verified for {request.recipient}. A request link is not
            an onchain one-time invoice. It does not reserve funds or prevent
            someone from paying it more than once.
          </p>
        </>
      )}
    </div>
  );
}

/** Attaches the payer onchain when a verified request is opened. */
function VerifiedTracker({ request }: { request: PaymentRequest }) {
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    void writeContractAsync({
      address: ACTIVITY_REGISTRY_ADDRESS,
      abi: ACTIVITY_REGISTRY_ABI,
      functionName: "attachPayer",
      args: [requestIdKey(request.requestId)],
    }).catch(() => {});
  }, [request, writeContractAsync]);

  return null;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { ConfidentialTransferForm } from "@/components/zama/confidential-transfer-form";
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
                cUSDCMock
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

      {signatureStatus === "verified" && (
        <>
          <ConfidentialTransferForm
            initialRecipient={request.recipient}
            initialAmount={request.amount ?? ""}
            amountLocked={Boolean(request.amount)}
            recipientLocked
          />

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

"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { usePublicClient } from "wagmi";
import { ConfidentialTransferForm } from "@/components/zama/confidential-transfer-form";
import { PublicRequestPayment } from "@/components/payments/public-request-payment";
import { PUBLIC_USDC } from "@/lib/payment-request";
import {
  PAYMENT_REQUEST_ABI,
  PAYMENT_REQUEST_ADDRESS,
  REQUEST_STATUS,
  REQUEST_STATUS_LABELS,
  requestIdKey,
} from "@/lib/payment-requests";
import {
  decodePaymentRequest,
  validatePaymentRequest,
  verifyPaymentRequest,
  type PaymentRequest,
} from "@/lib/payment-request";

const ZERO_HASH =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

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

  const publicClient = usePublicClient();
  const [requestStatus, setRequestStatus] = useState<number | null>(null);
  const [paidInfo, setPaidInfo] = useState<{
    paidBy: string;
    paidTx: string;
  } | null>(null);
  const [confidentialSent, setConfidentialSent] = useState(false);

  // Read the onchain request record (status + payment claim).
  useEffect(() => {
    if (!request || !publicClient) return;
    let cancelled = false;
    publicClient
      .readContract({
        address: PAYMENT_REQUEST_ADDRESS,
        abi: PAYMENT_REQUEST_ABI,
        functionName: "getRequest",
        args: [requestIdKey(request.requestId)],
      })
      .then((r) => {
        if (cancelled) return;
        const rec = r as unknown as {
          status: number;
          paidBy: `0x${string}`;
          paidTx: `0x${string}`;
        };
        setRequestStatus(rec.status);
        if (rec.status === REQUEST_STATUS.PAID) {
          setPaidInfo({
            paidBy: rec.paidBy,
            paidTx:
              rec.paidTx === ZERO_HASH
                ? ""
                : `${rec.paidTx.slice(0, 10)}…`,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [request, publicClient]);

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

  const isPublic = request.token.toLowerCase() === PUBLIC_USDC.toLowerCase();
  const linkInactive =
    requestStatus === REQUEST_STATUS.PAID ||
    requestStatus === REQUEST_STATUS.CANCELLED;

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

          {request.message && (
            <div>
              <p className="text-xs font-medium text-zinc-500">Message</p>
              <p className="mt-1 rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-800">
                {request.message}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-zinc-500">Token</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {isPublic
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
                {request.amount ? `${request.amount} ${isPublic ? "USDC" : "cUSDC"}` : "Any amount"}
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
              {paidInfo && (
                <p className="mt-1 break-all font-mono text-[11px] text-zinc-500">
                  confirmed by {paidInfo.paidBy}
                  {paidInfo.paidTx ? ` · tx ${paidInfo.paidTx}` : ""}
                </p>
              )}
            </div>
            <p className="max-w-[45%] text-right text-[11px] leading-4 text-zinc-400">
              {isPublic
                ? "Public requests are paid and closed in a single transaction."
                : "Confidential requests close when the recipient confirms receipt onchain."}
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

      {signatureStatus === "verified" && linkInactive && (
        <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-center">
          <p className="font-semibold text-zinc-900">
            {requestStatus === REQUEST_STATUS.PAID
              ? "This request has been paid."
              : "This request was cancelled."}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            The link is inactive — ask the sender for a new request if
            another payment is needed.
          </p>
        </section>
      )}

      {signatureStatus === "verified" && !linkInactive && isPublic && (
        <>
          <PublicRequestPayment
            initialRecipient={request.recipient}
            requestId={requestIdKey(request.requestId)}
            fixedAmount={request.amount}
            onPaid={() => {
              setRequestStatus(REQUEST_STATUS.PAID);
              setPaidInfo({ paidBy: "", paidTx: "" });
            }}
          />
          <p className="text-center text-xs leading-5 text-zinc-400">
            Signature verified for {request.recipient}. A request link is not
            an onchain one-time invoice. It does not reserve funds or prevent
            someone from paying it more than once.
          </p>
        </>
      )}

      {signatureStatus === "verified" && !linkInactive && !isPublic && (
        <>
          {confidentialSent ? (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="font-semibold text-emerald-900">
                Confidential payment submitted.
              </p>
              <p className="mt-1 text-sm leading-6 text-emerald-800">
                Once the transfer settles, the recipient confirms receipt
                onchain and this request is marked paid automatically.
              </p>
            </section>
          ) : (
            <ConfidentialTransferForm
              initialRecipient={request.recipient}
              initialAmount={request.amount ?? ""}
              amountLocked={Boolean(request.amount)}
              recipientLocked
              onSuccess={() => setConfidentialSent(true)}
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

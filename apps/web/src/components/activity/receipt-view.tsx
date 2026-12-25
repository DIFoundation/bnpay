"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount, usePublicClient } from "wagmi";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  loadPaymentHistory,
  type RecordedPayment,
} from "@/lib/transaction-history";
import {
  fetchRegistryActivity,
  type RegistryEntry,
} from "@/lib/activity-registry";

const KIND_LABELS: Record<number, string> = {
  0: "Public transfer",
  1: "Confidential transfer",
  2: "Spending limit set",
  3: "Spending check",
  4: "Activity",
};

export function ReceiptView({ txHash: txHashProp }: { txHash?: string }) {
  const searchParams = useSearchParams();
  const txHash = txHashProp ?? searchParams.get("hash") ?? "";
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [local, setLocal] = useState<RecordedPayment | null>(null);
  const [registry, setRegistry] = useState<RegistryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      if (address) {
        const records = loadPaymentHistory(address);
        const match = records.find(
          (r) => r.txHash.toLowerCase() === txHash.toLowerCase(),
        );
        if (!cancelled) setLocal(match ?? null);

        if (publicClient) {
          try {
            const entries = await fetchRegistryActivity(publicClient, address);
            if (!cancelled) {
              setRegistry(
                entries.filter(
                  (e) => e.refId.toLowerCase() === txHash.toLowerCase(),
                ),
              );
            }
          } catch {
            if (!cancelled) setRegistry([]);
          }
        }
      }
      if (!cancelled) setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [address, publicClient, txHash]);

  if (!txHash) {
    return (
      <p className="text-sm text-zinc-500">
        No transaction hash provided.{" "}
        <Link href="/activity" className="text-amber-700 underline">
          Back to activity
        </Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* <Link
        href="/activity"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        <ArrowLeft size={16} /> Back to activity
      </Link> */}

      <section className="rounded-2xl border border-zinc-200 bg-white p-6">
        {!txHashProp && (
          <Link
            href="/activity"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft size={16} /> Back to activity
          </Link>
        )}
        <h1 className="text-xl font-bold text-zinc-950">Payment receipt</h1>
        <p className="mt-1 break-all font-mono text-xs text-zinc-500">
          {txHash}
        </p>

        {loading ? (
          <p className="mt-6 text-sm text-zinc-500">Loading receipt…</p>
        ) : !isConnected ? (
          <p className="mt-6 text-sm text-zinc-500">
            Connect your wallet to view this receipt.
          </p>
        ) : !local && registry.length === 0 ? (
          <p className="mt-6 text-sm text-zinc-500">
            No BNPay record found for this transaction on this device or in
            the activity registry. It may be an older transaction or sent
            outside BNPay.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {local && (
              <div className="rounded-xl bg-zinc-50 p-4">
                <p className="text-xs font-medium text-zinc-500">
                  Device record
                </p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Type</dt>
                    <dd className="font-medium text-zinc-900">
                      {local.type === "confidential"
                        ? "Confidential"
                        : "Public"}{" "}
                      · {local.tokenLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Counterparty</dt>
                    <dd
                      className="break-all font-mono text-xs text-zinc-900 cursor-pointer hover:text-zinc-700"
                      onClick={() => {
                        navigator.clipboard.writeText(local.counterparty);
                      }}
                    >
                      {local.counterparty}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Amount</dt>
                    <dd className="font-medium text-zinc-900">
                      {local.amount} {local.tokenLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Status</dt>
                    <dd className="font-medium capitalize text-zinc-900">
                      {local.status}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Time</dt>
                    <dd className="text-zinc-900">
                      {new Date(local.timestamp).toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {registry.map((e) => (
              <div
                key={e.id.toString()}
                className="rounded-xl border border-amber-200 bg-amber-50/50 p-4"
              >
                <p className="text-xs font-medium text-zinc-500">
                  Onchain registry entry
                </p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Action</dt>
                    <dd className="font-medium text-zinc-900">
                      {KIND_LABELS[e.kind] ?? "Activity"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Direction</dt>
                    <dd className="font-medium text-zinc-900">
                      {e.incoming ? "Received" : "Sent"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Counterparty</dt>
                    <dd
                      className="break-all font-mono text-xs text-zinc-900 cursor-pointer hover:text-zinc-700"
                      onClick={() => {
                        navigator.clipboard.writeText(e.counterparty);
                      }}
                    >
                      {e.counterparty}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Amount</dt>
                    <dd className="font-medium text-zinc-900">
                      {e.privacy === 1
                        ? "Hidden (confidential)"
                        : e.amount > 0n
                          ? `${(Number(e.amount) / 1_000_000).toLocaleString()} USDC`
                          : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Privacy</dt>
                    <dd className="font-medium text-zinc-900">
                      {e.privacy === 1 ? "Confidential" : "Public"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">Time</dt>
                    <dd className="text-zinc-900">
                      {new Date(Number(e.timestamp) * 1000).toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}

        <a
          href={`https://testnet.bscscan.com/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          <ExternalLink size={15} />
          View on BscScan
        </a>
      </section>
    </div>
  );
}

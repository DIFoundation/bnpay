"use client";

import { Activity, ArrowDownLeft, ArrowUpRight, RefreshCw } from "lucide-react";
import { useActivity } from "@/lib/use-activity";
import { ReceiptDialog } from "@/components/activity/receipt-dialog";
import type { RegistryEntry } from "@/lib/activity-registry";

function shorten(value: string) {
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

const KIND_LABELS: Record<number, { label: string; confidential: boolean }> = {
  0: { label: "Public transfer", confidential: false },
  1: { label: "Confidential transfer", confidential: true },
  2: { label: "Spending limit set", confidential: true },
  3: { label: "Spending check", confidential: true },
  4: { label: "Activity", confidential: false },
};

export function ActivityList() {
  const { entries, isConnected, refresh } = useActivity();

  if (!isConnected) {
    return (
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-center">
        <p className="text-sm text-zinc-500">
          Connect your wallet to view payment activity.
        </p>
      </section>
    );
  }

  if (entries.length === 0) {
    return (
      <section className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
          <Activity size={22} />
        </div>
        <h2 className="mt-4 text-base font-semibold text-zinc-950">
          No activity yet
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Public, confidential and shielded transactions involving your wallet
          will appear here.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>
      {entries.map((entry) => (
        <RegistryRow key={entry.id.toString()} entry={entry} />
      ))}
      <p className="pt-2 text-center text-xs text-zinc-400">
        Onchain token transfers and spending-guard events recorded in the
        ActivityRegistry contract.
      </p>
    </section>
  );
}

function RegistryRow({ entry }: { entry: RegistryEntry }) {
  const meta = KIND_LABELS[entry.kind] ?? KIND_LABELS[4];
  const isConfidential = entry.privacy === 1;
  const isTransfer = entry.kind === 0 || entry.kind === 1;
  const zeroAddress =
    "0x0000000000000000000000000000000000000000";
  const counterparty =
    entry.counterparty.toLowerCase() === zeroAddress
      ? null
      : entry.counterparty;
  const amount =
    !isConfidential && entry.amount > 0n
      ? `${(Number(entry.amount) / 1_000_000).toLocaleString()} USDC`
      : null;

  const direction = entry.incoming ? "Received" : "Sent";
  const preposition = entry.incoming ? "from" : "to";
  const title = isTransfer
    ? `${direction} ${amount ?? ""} ${preposition} ${
        counterparty ? shorten(counterparty) : "—"
      }`
    : `${meta.label}${counterparty ? ` ${preposition} ${shorten(counterparty)}` : ""}`;

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              meta.confidential
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {entry.incoming ? (
              <ArrowDownLeft size={18} />
            ) : (
              <ArrowUpRight size={18} />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-950">{title}</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              {new Date(Number(entry.timestamp) * 1000).toLocaleString()}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            isConfidential
              ? "bg-amber-100 text-amber-800"
              : "bg-emerald-100 text-emerald-800"
          }`}
        >
          {isConfidential ? "Confidential" : "Public"}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-700">
          {!isTransfer
            ? amount ?? (isConfidential ? "Amount hidden" : "—")
            : isConfidential
              ? "Amount hidden"
              : ""}
        </p>
        <ReceiptDialog txHash={entry.refId}>
          <span className="break-all font-mono text-xs text-zinc-500 underline hover:text-zinc-800">
            {shorten(entry.refId)}
          </span>
        </ReceiptDialog>
      </div>
    </article>
  );
}

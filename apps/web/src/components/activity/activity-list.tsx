"use client";

import { Activity, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useActivity } from "@/lib/use-activity";
import type { RecordedPayment } from "@/lib/transaction-history";
import type { RegistryEntry } from "@/lib/activity-registry";

function shorten(value: string) {
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

const statusStyles: Record<RecordedPayment["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
};

const KIND_LABELS: Record<number, { label: string; confidential: boolean }> = {
  0: { label: "Public transfer", confidential: false },
  1: { label: "Confidential transfer", confidential: true },
  2: { label: "Spending limit set", confidential: true },
  3: { label: "Spending check", confidential: true },
  4: { label: "Activity", confidential: false },
};

export function ActivityList() {
  const { entries, isConnected } = useActivity();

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
      {entries.map((entry) =>
        entry.source === "local" ? (
          <LocalRow key={entry.payment.id} payment={entry.payment} />
        ) : (
          <RegistryRow key={entry.entry.id.toString()} entry={entry.entry} />
        ),
      )}
      <p className="pt-2 text-center text-xs text-zinc-400">
        Combines payments sent from this device with onchain token transfers
        and spending-guard events involving your wallet.
      </p>
    </section>
  );
}

function LocalRow({ payment }: { payment: RecordedPayment }) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              payment.type === "confidential"
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            <ArrowUpRight size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-950">
              {payment.type === "confidential"
                ? "Confidential payment"
                : "Public payment"}{" "}
              · {payment.tokenLabel}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              To {payment.counterparty ? shorten(payment.counterparty) : "—"} ·{" "}
              {new Date(payment.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[payment.status]}`}
        >
          {payment.status}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-700">
          {payment.amount ? `${payment.amount} ${payment.tokenLabel}` : "—"}
        </p>
        <a
          href={`https://testnet.bscscan.com/tx/${payment.txHash}`}
          target="_blank"
          rel="noreferrer"
          className="break-all font-mono text-xs text-zinc-500 underline hover:text-zinc-800"
        >
          {shorten(payment.txHash)}
        </a>
      </div>
    </article>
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
        <a
          href={`https://testnet.bscscan.com/tx/${entry.refId}`}
          target="_blank"
          rel="noreferrer"
          className="break-all font-mono text-xs text-zinc-500 underline hover:text-zinc-800"
        >
          {shorten(entry.refId)}
        </a>
      </div>
    </article>
  );
}

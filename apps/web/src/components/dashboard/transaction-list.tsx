"use client";

import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useActivity } from "@/lib/use-activity";

export function TransactionList() {
  const { entries, isConnected } = useActivity();
  const recent = entries.slice(0, 5);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Recent activity
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {isConnected
              ? "Your latest onchain and device-recorded payments"
              : "Connect a wallet to see activity"}
          </p>
        </div>
        <Link
          href="/activity"
          className="text-xs font-semibold text-amber-700 hover:text-amber-800"
        >
          View all
        </Link>
      </div>

      {!isConnected || recent.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-400">
          No activity to show yet.
        </p>
      ) : (
        <div className="space-y-1">
          {recent.map((entry) => {
            const isLocal = entry.source === "local";
            const payment = isLocal ? entry.payment : null;
            const reg = !isLocal ? entry.entry : null;

            const KIND_LABELS = [
              "Public transfer",
              "Confidential transfer",
              "Spending limit set",
              "Spending check",
              "Activity",
            ];

            const baseLabel = payment
              ? payment.type === "confidential"
                ? "Confidential payment"
                : "Public payment"
              : KIND_LABELS[reg!.kind] ?? "Activity";
            const isTransferReg =
              !payment && (reg!.kind === 0 || reg!.kind === 1);
            const label = isTransferReg
              ? `${reg!.incoming ? "Received" : "Sent"} ${baseLabel.toLowerCase()}`
              : baseLabel;

            const privacy = payment
              ? payment.type === "confidential"
                ? "Confidential"
                : "Public"
              : reg!.privacy === 1
                ? "Confidential"
                : "Public";

            const zeroAddress =
              "0x0000000000000000000000000000000000000000";
            const counterparty = payment?.counterparty ??
              (reg && reg.counterparty.toLowerCase() !== zeroAddress
                ? reg.counterparty
                : null);
            const amount =
              payment?.amount && payment.tokenLabel
                ? `${payment.amount} ${payment.tokenLabel}`
                : reg && reg.privacy === 0 && reg.amount > 0n
                  ? `${(Number(reg.amount) / 1_000_000).toLocaleString()} USDC`
                  : null;
            const status = payment?.status ?? "confirmed";
            const txHash = payment?.txHash ?? reg?.refId ?? null;
            const ts =
              payment?.timestamp ??
              (reg ? Number(reg.timestamp) * 1000 : null);

            return (
              <div
                key={isLocal ? payment!.id : reg!.id.toString()}
                className="flex items-center justify-between gap-3 border-b border-zinc-100 py-4 last:border-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700">
                    {privacy === "Confidential" ? (
                      <ShieldCheck size={18} className="text-amber-600" />
                    ) : (
                      <ArrowUpRight size={18} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {label}
                    </p>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {counterparty
                        ? `${counterparty.slice(0, 8)}...${counterparty.slice(-6)}`
                        : "Onchain"}{" "}
                      · {ts ? new Date(ts).toLocaleDateString() : "—"}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-400">
                      {privacy} · {status}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-zinc-900">
                    {amount ?? "—"}
                  </p>
                  {txHash && (
                    <a
                      href={`https://testnet.bscscan.com/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block font-mono text-[10px] text-zinc-400 underline"
                    >
                      {txHash.slice(0, 8)}...{txHash.slice(-4)}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

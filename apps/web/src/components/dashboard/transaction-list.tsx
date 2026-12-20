import {
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { demoTransactions } from "@/features/dashboard/mock-data";

const money = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

export function TransactionList() {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Recent activity
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Illustrative transaction records
          </p>
        </div>

        <Link
          href="/activity"
          className="text-xs font-semibold text-amber-700 hover:text-amber-800"
        >
          View all
        </Link>
      </div>

      <div className="space-y-1">
        {demoTransactions.map((transaction) => {
          const received = transaction.type === "received";

          return (
            <div
              key={transaction.id}
              className="flex items-center justify-between gap-3 border-b border-zinc-100 py-4 last:border-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    received
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {received ? (
                    <ArrowDownLeft size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {transaction.description}
                  </p>
                  <p className="mt-1 truncate text-xs text-zinc-500">
                    {transaction.counterparty} · {transaction.date}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {transaction.privacy === "private" ? (
                      <ShieldCheck size={12} className="text-emerald-600" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                    )}
                    <span className="text-[10px] text-zinc-400">
                      {transaction.privacy} · {transaction.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className={`text-sm font-semibold ${
                    received ? "text-emerald-700" : "text-zinc-900"
                  }`}
                >
                  {received ? "+" : "−"}
                  {money.format(transaction.amount)}
                </p>
                <p className="mt-1 text-[10px] text-zinc-400">
                  {transaction.id}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
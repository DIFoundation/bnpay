import { ArrowDownToLine, ArrowUpRight, Eye, Wallet } from "lucide-react";
import { demoAccount } from "@/features/dashboard/mock-data";

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

export function BalanceCard() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-zinc-950 p-6 text-white sm:p-8">
      <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
      <div className="absolute -right-8 -top-16 h-52 w-52 rounded-full border border-white/10" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-zinc-300">
            <Wallet size={17} />
            Total portfolio balance
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium text-zinc-300">
            DEMO DATA
          </span>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-400">Estimated balance</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {naira.format(demoAccount.balance)}
            </h2>
            <p className="mt-2 text-xs text-zinc-500">
              Illustrative value · Not connected to a wallet
            </p>
          </div>

          <div className="flex gap-2">
            <div className="rounded-xl border border-white/10 bg-white/10 p-3">
              <ArrowDownToLine size={19} />
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-3">
              <ArrowUpRight size={19} />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Eye size={15} />
            Demo portfolio
          </div>
          <span className="text-xs text-zinc-400">
            Network: {demoAccount.network}
          </span>
        </div>
      </div>
    </section>
  );
}
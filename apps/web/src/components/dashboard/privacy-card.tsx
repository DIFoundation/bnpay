import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export function PrivacyCard() {
  return (
    <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 sm:p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
        <ShieldCheck size={23} />
      </div>

      <div className="mt-5 flex items-center gap-2">
        <h2 className="text-base font-semibold text-zinc-900">
          Financial privacy
        </h2>
        <Sparkles size={15} className="text-amber-600" />
      </div>

      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Choose how your payments are handled. BNPay offers three modes with
        different transparency trade-offs — and never silently falls back to
        a more public route.
      </p>

      <div className="mt-5 space-y-3">
        <div className="rounded-xl bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-700">
              Public payments
            </span>
            <span className="text-[10px] font-medium text-emerald-700">
              Available
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-zinc-500">
            Sender, recipient, token and amount are all visible onchain.
          </p>
        </div>

        <div className="rounded-xl bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-700">
              Confidential payments
            </span>
            <span className="text-[10px] font-medium text-emerald-700">
              Testnet
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-zinc-500">
            Zama FHE encrypts transfer amounts. Addresses and transaction
            activity remain publicly visible.
          </p>
        </div>

        <div className="rounded-xl bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-700">
              Shielded payments
            </span>
            <span className="text-[10px] font-medium text-amber-700">
              In development
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-5 text-zinc-500">
            Anoma private transfers hide amounts and recipients. Requires
            service access currently pending — Pay Address identity is
            already available.
          </p>
        </div>
      </div>

      <Link
        href="/payments"
        className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-amber-800 hover:text-amber-950"
      >
        Choose a payment mode
        <ArrowRight size={15} />
      </Link>
    </section>
  );
}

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
        Choose how your payments are handled. BNPay is being built to support
        both transparent and shielded payment experiences.
      </p>

      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between rounded-xl bg-white p-3">
          <span className="text-xs font-medium text-zinc-700">
            Public payments
          </span>
          <span className="text-[10px] text-zinc-400">Planned</span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-white p-3">
          <span className="text-xs font-medium text-zinc-700">
            Shielded payments
          </span>
          <span className="text-[10px] text-zinc-400">In development</span>
        </div>
      </div>

      <Link
        href="/settings"
        className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-amber-800 hover:text-amber-950"
      >
        Explore privacy settings
        <ArrowRight size={15} />
      </Link>
    </section>
  );
}
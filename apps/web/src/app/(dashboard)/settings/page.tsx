import { WalletConnection } from "@/components/wallet/wallet-connection";
import { PrivacyCard } from "@/components/dashboard/privacy-card";
import { ACTIVITY_REGISTRY_ADDRESS } from "@/lib/activity-registry";
import { PAYMENT_REQUEST_ADDRESS } from "@/lib/payment-requests";
import { SPENDING_GUARD_ADDRESS } from "@/lib/contracts";
import { ShieldCheck, Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">BNPay preferences</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Manage your wallet connection, network and privacy preferences.
        </p>
      </section>

      <WalletConnection />

      <PrivacyCard />

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
            <Settings size={18} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              About BNPay
            </h2>
            <p className="text-xs text-zinc-500">
              Self-custodial payments on BNB Smart Chain Testnet
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-2 text-sm text-zinc-600">
          <p>
            <span className="font-medium text-zinc-900">Network:</span> BNB
            Smart Chain Testnet (chain 97)
          </p>
          <p>
            <span className="font-medium text-zinc-900">Contracts:</span>{" "}
            <span className="break-all font-mono text-xs">
              SpendingGuard {SPENDING_GUARD_ADDRESS} · ActivityRegistry{" "}
              {ACTIVITY_REGISTRY_ADDRESS} · PaymentRequest{" "}
              {PAYMENT_REQUEST_ADDRESS}
            </span>
          </p>
          <p className="flex items-start gap-2 pt-2 text-xs text-zinc-500">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            BNPay never custodies funds. Wallet signatures stay in your
            browser; nothing is sent to a BNPay server.
          </p>
        </div>
      </section>
    </div>
  );
}

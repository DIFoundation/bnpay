"use client";

import { useAccount } from "wagmi";
import { CreditCard, Wallet } from "lucide-react";

/** SEC-001: displays public wallet + Anoma Pay Address as distinct identities. */
export function PaymentIdentityCard() {
  const { address, isConnected } = useAccount();

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <h2 className="font-semibold text-zinc-950">Your payment identities</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Public and shielded identities are separate and never merged.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-zinc-50 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
            <Wallet size={14} /> Public wallet
          </div>
          <p className="mt-2 break-all font-mono text-sm font-semibold text-zinc-900">
            {isConnected && address ? address : "Not connected"}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Visible onchain for public transfers
          </p>
        </div>

        <div className="rounded-xl bg-violet-50 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-violet-700">
            <CreditCard size={14} /> Anoma Pay Address
          </div>
          <p className="mt-2 text-sm font-semibold text-violet-900">
            Derive under Receive or Payments → Shielded
          </p>
          <p className="mt-1 text-[11px] text-violet-600">
            Private shielded identity — keep it private
          </p>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-4 text-zinc-400">
        Usernames or display names are not cryptographically verified in
        this version. Always confirm the full address before paying.
      </p>
    </section>
  );
}

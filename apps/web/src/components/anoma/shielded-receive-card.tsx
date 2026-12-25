import { ShieldCheck } from "lucide-react";

export function ShieldedReceiveCard() {
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-amber-100 p-2 text-amber-800">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neutral-950">
            Shielded receive via Anoma Pay Address
          </h2>
          <p className="mt-1 text-sm leading-6 text-neutral-600">
            Your Anoma Pay Address (above) is a separate shielded identity.
            When shielded transfers are enabled, senders will pay to this
            address and neither the amount nor your wallet link will be
            publicly visible.
          </p>
          <ul className="mt-3 space-y-1.5 text-xs leading-5 text-neutral-500">
            <li>
              • <span className="font-medium text-neutral-700">Today:</span>{" "}
              Pay Address generation and sharing works locally — no service
              access required.
            </li>
            <li>
              • <span className="font-medium text-neutral-700">Deposits &amp; withdrawals:</span>{" "}
              handled by the AnomaPay app (anomapay.app) — BNPay does not
              custody or settle shielded funds. Shielded transfers are live
              on BSC mainnet under Payments.
            </li>
            <li>
              • <span className="font-medium text-neutral-700">Privacy note:</span>{" "}
              your Pay Address is not linked to your wallet address onchain.
              Keep it private to avoid revealing your shielded activity.
            </li>
            <li>
              • <span className="font-medium text-neutral-700">Restoring:</span>{" "}
              your Pay Address is derived from a signature by your wallet.
              To restore it on another device, reconnect the same wallet and
              sign the same derivation message — no seed phrase or backend
              account is involved.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

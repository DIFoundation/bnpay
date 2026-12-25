import { PublicTransferForm } from "@/components/payments/public-transfer-form";
import { ConfidentialTransferForm } from "@/components/zama/confidential-transfer-form";
import { SpendingGuard } from "@/components/zama/spending-guard";
import { ShieldedTransfer } from "@/components/anoma/shielded-transfer";
import { PaymentRequestsPanel } from "@/components/payments/payment-requests-panel";

export default function PaymentsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">
          BNPay payments
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Payments
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Send and receive payments with flexible privacy options.
          Start with confidential stablecoin transfers.
        </p>
      </section>

      <PublicTransferForm />

      <ConfidentialTransferForm />

      <SpendingGuard />

      <ShieldedTransfer />

      <PaymentRequestsPanel />

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-neutral-950">
          How privacy works in BNPay
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-6 text-neutral-600">
          <p>
            <span className="font-medium text-neutral-900">Public</span> —
            standard ERC-20 transfers. Everything is visible onchain.
          </p>
          <p>
            <span className="font-medium text-neutral-900">Confidential</span>{" "}
            — Zama FHEVM encrypts the amount inside the contract. The
            transaction, addresses and timing remain visible; the value does
            not.
          </p>
          <p>
            <span className="font-medium text-neutral-900">Shielded</span> —
            Anoma private transfers hide amounts and recipients entirely.
            Currently mainnet-only (real funds); your Anoma Pay Address is
            available under Receive.
          </p>
          <p className="text-xs text-neutral-400">
            BNPay never silently switches a payment to a more public mode.
            Confidential payments still reveal wallet addresses and
            transaction activity on the public blockchain.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
            <span className="text-lg">◇</span>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-neutral-950">
              Confidential payment powered by Zama
            </h2>

            <p className="mt-1 text-sm leading-6 text-neutral-500">
              Payment amounts are encrypted and processed through
              confidential smart-contract operations. Wallet addresses,
              transaction timing and transaction activity remain visible
              on the public blockchain.
            </p>
          </div>
        </div>
      </section>

      <p className="text-center text-xs text-zinc-400">
        BNPay testnet development preview. Testnet assets have no guaranteed
        monetary value.
      </p>
    </div>
  );
}

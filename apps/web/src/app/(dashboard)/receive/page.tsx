import { ReceiveDetails } from "@/components/receive/receive-details";
import { ConfidentialBalance } from "@/components/zama/confidential-balance";
import { PaymentRequestForm } from "@/components/receive/payment-request-form";
import { AnomaIdentity } from "@/components/anoma/anoma-identity";
import { ShieldedReceiveCard } from "@/components/anoma/shielded-receive-card";
import { PaymentIdentityCard } from "@/components/receive/payment-identity-card";

export default function ReceivePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">Incoming payments</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Receive payments
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Share your wallet address or create a payment request for a
          confidential transfer on BNB Smart Chain Testnet.
        </p>
      </section>

      <PaymentIdentityCard />

      <ReceiveDetails />

      <AnomaIdentity />

      <ShieldedReceiveCard />

      <PaymentRequestForm />

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">
            Your confidential balance
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Check your cUSDCMock balance after receiving a confidential transfer.
          </p>
        </div>
        <ConfidentialBalance />
      </section>

      <p className="text-center text-xs text-zinc-400">
        BNPay testnet development preview. Testnet assets have no guaranteed
        monetary value.
      </p>
    </div>
  );
}

import { WalletConnection } from "@/components/wallet/wallet-connection";

export default function WalletPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">BNPay wallet infrastructure</p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Your wallet
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Connect an existing wallet to BNPay. Your assets remain under
          your control while we build the rest of the wallet experience.
        </p>
      </section>

      <WalletConnection />

      <p className="text-center text-xs text-zinc-400">
        BNPay testnet development preview. No real payments are performed here.
      </p>
    </div>
  );
}
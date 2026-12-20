import { WalletConnection } from "@/components/wallet/wallet-connection";
import { NativeBalance } from "@/components/wallet/native-balance";
import { ConfidentialBalance } from "@/components/zama/confidential-balance";
import { ShieldForm } from "@/components/zama/shield-form";

export default function WalletPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">
          BNPay wallet infrastructure
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Your wallet
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Connect your wallet, inspect your onchain assets and manage
          your network connection.
        </p>
      </section>

      <WalletConnection />

      <NativeBalance />

      <ConfidentialBalance />

      <ShieldForm />

      <p className="text-center text-xs text-zinc-400">
        BNPay testnet development preview. Testnet assets have no guaranteed
        monetary value.
      </p>
    </div>
  );
}

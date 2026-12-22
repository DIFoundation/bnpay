import { BalanceCard } from "@/components/dashboard/balance-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { PrivacyCard } from "@/components/dashboard/privacy-card";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">Your financial overview</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Welcome to BNPay
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Manage your money with more control and privacy.
        </p>
      </section>

      <BalanceCard />

      <QuickActions />

      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <TransactionList />
        <PrivacyCard />
      </div>

      <p className="text-center text-[11px] text-zinc-400">
        BNPay development preview on BNB Smart Chain Testnet. Testnet assets
        have no guaranteed monetary value.
      </p>
    </div>
  );
}
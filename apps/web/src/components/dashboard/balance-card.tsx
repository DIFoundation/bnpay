"use client";

import { useAccount, useBalance, useChainId, useReadContract } from "wagmi";
import { Wallet } from "lucide-react";
import { PUBLIC_USDC } from "@/components/payments/public-transfer-form";

const BNB_TESTNET_CHAIN_ID = 97;

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

function formatToken(value: bigint | undefined, decimals = 6) {
  if (value === undefined) return "—";
  const whole = value / 10n ** BigInt(decimals);
  const frac = (value % 10n ** BigInt(decimals))
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : `${whole}`;
}

export function BalanceCard() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const { data: bnb } = useBalance({
    address,
    query: { enabled: Boolean(address) },
  });

  const { data: usdc } = useReadContract({
    address: PUBLIC_USDC,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const onTestnet = chainId === BNB_TESTNET_CHAIN_ID;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-zinc-950 p-6 text-white sm:p-8">
      <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
      <div className="absolute -right-8 -top-16 h-52 w-52 rounded-full border border-white/10" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-zinc-300">
            <Wallet size={17} />
            Wallet balances
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium text-zinc-300">
            BNB TESTNET
          </span>
        </div>

        {isConnected && address ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-zinc-400">BNB</p>
              <p className="mt-1 text-2xl font-bold tracking-tight">
                {bnb
                  ? `${(Number(bnb.value) / 10 ** bnb.decimals).toFixed(4)} BNB`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-400">USDCMock (public)</p>
              <p className="mt-1 text-2xl font-bold tracking-tight">
                {formatToken(usdc as bigint | undefined)} USDC
              </p>
            </div>
            <p className="text-xs text-zinc-500 sm:col-span-2">
              {address.slice(0, 10)}...{address.slice(-8)} ·{" "}
              {onTestnet ? "BNB Smart Chain Testnet" : "Wrong network — switch to chain 97"}
            </p>
          </div>
        ) : (
          <div className="mt-8">
            <p className="text-lg font-semibold">Connect your wallet</p>
            <p className="mt-2 text-sm text-zinc-400">
              Balances and activity appear here once a wallet is connected.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

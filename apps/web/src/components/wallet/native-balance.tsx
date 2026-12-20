"use client";

import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import { bscTestnet } from "wagmi/chains";
import { RefreshCw, Coins, AlertCircle } from "lucide-react";

const ZERO_ADDRESS =
  "0x0000000000000000000000000000000000000000" as const;

export function NativeBalance() {
  const { address, chainId, isConnected } = useAccount();

  const isCorrectNetwork = chainId === bscTestnet.id;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useBalance({
    address: address ?? ZERO_ADDRESS,
    chainId: bscTestnet.id,
    query: {
      enabled: Boolean(isConnected && address && isCorrectNetwork),
      refetchOnWindowFocus: true,
    },
  });

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Coins size={20} />
          </span>

          <div>
            <h2 className="text-sm font-semibold text-zinc-950">
              Native asset
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              BNB Smart Chain Testnet
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={!isConnected || !isCorrectNetwork || isFetching}
          aria-label="Refresh BNB balance"
          className="rounded-lg border border-zinc-200 p-2 text-zinc-500 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="mt-6">
        {!isConnected ? (
          <p className="text-sm text-zinc-500">
            Connect your wallet to view your BNB balance.
          </p>
        ) : !isCorrectNetwork ? (
          <p className="text-sm text-amber-700">
            Switch to BNB Smart Chain Testnet to view your balance.
          </p>
        ) : isLoading ? (
          <p className="text-sm text-zinc-500">
            Loading wallet balance...
          </p>
        ) : isError ? (
          <div className="flex items-start gap-2 text-sm text-red-600">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>
              Unable to load balance: {error?.message ?? "Unknown RPC error"}
            </span>
          </div>
        ) : (
          <>
          <p className="text-3xl font-bold tracking-tight text-zinc-950">
            {data ? formatEther(data.value) : "0"}{" "}
            <span className="text-base font-semibold text-zinc-500">
                {data?.symbol ?? "tBNB"}
            </span>
            </p>

            <p className="mt-2 text-xs text-zinc-400">
              Live onchain balance · Testnet asset
            </p>
          </>
        )}
      </div>
    </section>
  );
}
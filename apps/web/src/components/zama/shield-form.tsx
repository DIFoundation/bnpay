"use client";

import { useState, type FormEvent } from "react";
import { useShield } from "@zama-fhe/react-sdk";
import { erc20Abi, formatUnits, parseUnits } from "viem";
import { useAccount, useChainId, useReadContract } from "wagmi";

const PUBLIC_USDC =
  "0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC" as const;

const CONFIDENTIAL_USDC =
  "0xbD875FBC6048461f703691793049Da082CeF9e78" as const;

const BNB_TESTNET_CHAIN_ID = 97;
const TOKEN_DECIMALS = 6;

function formatBalance(value: bigint, decimals = TOKEN_DECIMALS) {
  const formatted = formatUnits(value, decimals);

  return formatted.includes(".")
    ? formatted.replace(/0+$/, "").replace(/\.$/, "")
    : formatted;
}

export function ShieldForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;

  const {
    data: publicBalance,
    isLoading: isPublicBalanceLoading,
    isFetching: isPublicBalanceFetching,
    error: publicBalanceError,
    refetch: refetchPublicBalance,
  } = useReadContract({
    address: PUBLIC_USDC,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: BNB_TESTNET_CHAIN_ID,
    query: {
      enabled: isConnected && isCorrectNetwork && !!address,
    },
  });

  const {
    mutateAsync: shield,
    isPending,
  } = useShield({ address: CONFIDENTIAL_USDC });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setTxHash(null);

    if (!isConnected) {
      setError("Connect your wallet first.");
      return;
    }

    if (!isCorrectNetwork) {
      setError("Switch to BNB Smart Chain Testnet.");
      return;
    }

    try {
      const rawAmount = parseUnits(amount.trim(), TOKEN_DECIMALS);

      if (rawAmount <= 0n) {
        setError("Enter an amount greater than zero.");
        return;
      }

      const result = await shield({ amount: rawAmount });

      setTxHash(result.txHash);
      setAmount("");

      await refetchPublicBalance();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Shielding failed. Please try again.",
      );
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <p className="text-sm font-medium text-neutral-500">
          Confidential payments
        </p>
        <h2 className="mt-1 text-lg font-semibold text-neutral-950">
          Shield your USDCMock
        </h2>
        <p className="mt-1 text-sm leading-6 text-neutral-500">
          Convert your public USDCMock into confidential cUSDCMock.
        </p>
      </div>

      <div className="mt-5 rounded-xl bg-neutral-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              Available public balance
            </p>

            <p className="mt-1 text-xl font-semibold text-neutral-950">
              {!isConnected || !isCorrectNetwork
                ? "—"
                : isPublicBalanceLoading
                  ? "Loading..."
                  : publicBalance !== undefined
                    ? formatBalance(publicBalance, TOKEN_DECIMALS)
                    : "—"}
              <span className="ml-2 text-sm font-medium text-neutral-500">
                USDCMock
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetchPublicBalance()}
            disabled={
              !isConnected ||
              !isCorrectNetwork ||
              isPublicBalanceFetching
            }
            className="text-xs font-medium text-neutral-600 underline-offset-4 hover:underline disabled:opacity-40"
          >
            {isPublicBalanceFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <p className="mt-2 text-xs text-neutral-400">
          {publicBalanceError
            ? "Unable to read USDCMock balance. Refresh to retry."
            : "Public tokens available for shielding."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="shield-amount"
            className="mb-2 block text-sm font-medium text-neutral-700"
          >
            Amount to shield
          </label>

          <div className="flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
            <input
              id="shield-amount"
              type="number"
              min="0.000001"
              step="0.000001"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isPending}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none disabled:opacity-50"
              required
            />
            <span className="px-4 text-sm font-medium text-neutral-500">
              USDCMock
            </span>
          </div>

          <p className="mt-2 text-xs text-neutral-400">
            Maximum precision: 6 decimal places.
          </p>
        </div>

        <button
          type="submit"
          disabled={
            isPending ||
            !isConnected ||
            !isCorrectNetwork ||
            !amount.trim()
          }
          className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Processing shield..." : "Shield USDCMock"}
        </button>
      </form>

      {!isConnected && (
        <p className="mt-3 text-sm text-amber-700">
          Connect your wallet to continue.
        </p>
      )}

      {isConnected && !isCorrectNetwork && (
        <p className="mt-3 text-sm text-amber-700">
          Switch to BNB Smart Chain Testnet.
        </p>
      )}

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {txHash && (
        <div className="mt-4 rounded-xl bg-emerald-50 p-3">
          <p className="text-sm font-medium text-emerald-800">
            Shield transaction submitted successfully.
          </p>
          <a
            href={`https://testnet.bscscan.com/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block break-all text-xs text-emerald-700 underline"
          >
            View transaction: {txHash}
          </a>
        </div>
      )}
    </section>
  );
}

"use client";

import { useConfidentialBalance } from "@zama-fhe/react-sdk";
import { formatUnits } from "viem";
import { useAccount, useChainId } from "wagmi";

const CONFIDENTIAL_USDC =
  "0xbD875FBC6048461f703691793049Da082CeF9e78" as const;

const TOKEN_DECIMALS = 6;
const BNB_TESTNET_CHAIN_ID = 97;

function formatBalance(value: bigint) {
  const formatted = formatUnits(value, TOKEN_DECIMALS);

  return formatted.includes(".")
    ? formatted.replace(/0+$/, "").replace(/\.$/, "")
    : formatted;
}

export function ConfidentialBalance() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;

  const {
    data: balance,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useConfidentialBalance(
    {
      address: CONFIDENTIAL_USDC,
      account: address,
    },
    {
      enabled: isConnected && isCorrectNetwork,
    },
  );

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            Confidential balance
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950">
            {isConnected && isCorrectNetwork
              ? balance !== undefined
                ? formatBalance(balance)
                : isLoading
                  ? "Loading..."
                  : "—"
              : "—"}
            <span className="ml-2 text-sm font-medium text-neutral-500">
              cUSDC
            </span>
          </h2>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          Private
        </span>
      </div>

      <div className="mt-4">
        {!isConnected ? (
          <p className="text-sm text-neutral-500">
            Connect your wallet to view your confidential balance.
          </p>
        ) : !isCorrectNetwork ? (
          <p className="text-sm text-amber-700">
            Switch to BNB Smart Chain Testnet to view this balance.
          </p>
        ) : error ? (
          <p className="text-sm text-red-600">
            Unable to load your confidential balance. Try refreshing.
          </p>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-neutral-500">
              Your balance is decrypted for your wallet.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="text-xs font-medium text-neutral-700 underline-offset-4 hover:underline disabled:opacity-50"
            >
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

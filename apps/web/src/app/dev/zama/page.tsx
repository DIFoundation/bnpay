"use client";

import {
  useTokenPairsLength,
  useTokenPairsRegistry,
  useWrappersRegistryAddress,
} from "@zama-fhe/react-sdk";
import { useAccount, useChainId } from "wagmi";

function shortenAddress(address: string) {
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

export default function ZamaDiagnosticPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const registryAddress = useWrappersRegistryAddress();
  const pairsQuery = useTokenPairsRegistry();
  const lengthQuery = useTokenPairsLength();

  const pairs = pairsQuery.data ?? [];

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Zama Integration Diagnostic
        </h1>
        <p className="text-sm text-gray-500">
          Read-only inspection of the BNB Testnet confidential token registry.
        </p>
      </div>

      <section className="rounded-xl border p-5">
        <h2 className="mb-3 font-semibold">Wallet connection</h2>

        <p>Connected: {isConnected ? "Yes" : "No"}</p>
        <p>Address: {address ?? "Not connected"}</p>
        <p>Chain ID: {chainId}</p>
        <p>
          Correct network: {chainId === 97 ? "Yes" : "No — switch to BNB Testnet"}
        </p>
      </section>

      <section className="rounded-xl border p-5">
        <h2 className="mb-3 font-semibold">Registry</h2>

        <p>
          Registry address:{" "}
          {registryAddress ?? "Not available"}
        </p>

        <p>
          Registered pairs:{" "}
          {lengthQuery.isLoading
            ? "Loading..."
            : lengthQuery.data?.toString() ?? "Unavailable"}
        </p>

        {lengthQuery.error && (
          <p className="text-sm text-red-600">
            Count error: {lengthQuery.error.message}
          </p>
        )}

        {pairsQuery.isLoading && <p>Loading token pairs...</p>}

        {pairsQuery.error && (
          <p className="text-sm text-red-600">
            Registry error: {pairsQuery.error.message}
          </p>
        )}

        {!pairsQuery.isLoading && !pairsQuery.error && pairs.length === 0 && (
          <p className="mt-3 text-sm text-gray-500">
            No token pairs returned.
          </p>
        )}

        <div className="mt-4 space-y-3">
          {pairs.map((pair, index) => (
            <div
              key={`${pair.tokenAddress}-${pair.confidentialTokenAddress}`}
              className="space-y-2 rounded-lg bg-gray-50 p-4 text-sm"
            >
              <p className="font-semibold">Pair {index + 1}</p>

              <p>
                Public token:{" "}
                <span title={pair.tokenAddress}>
                  {shortenAddress(pair.tokenAddress)}
                </span>
              </p>

              <p>
                Confidential token:{" "}
                <span title={pair.confidentialTokenAddress}>
                  {shortenAddress(pair.confidentialTokenAddress)}
                </span>
              </p>

              <p>
                Valid: {pair.isValid ? "Yes" : "No"}
              </p>
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={() => {
          void pairsQuery.refetch();
          void lengthQuery.refetch();
        }}
        className="rounded-lg bg-black px-5 py-3 text-sm font-medium text-white"
      >
        Refresh registry
      </button>
    </main>
  );
}
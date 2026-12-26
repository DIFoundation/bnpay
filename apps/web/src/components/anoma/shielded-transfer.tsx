"use client";

import { useState } from "react";
import { useAccount, useChainId, useSignMessage } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { parseUnits } from "viem";
import {
  deriveAnomaIdentity,
  getAnomaBalances,
  getAnomaChains,
  getTransactionResult,
  isValidPayAddress,
  sendTransfer,
  type AnomaBalance,
} from "@bnpay/anoma";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { ANOMA_CHAIN_ID } from "@/lib/contracts";

const ANOMA_DERIVATION_MESSAGE =
  "BNPay Anoma Pay Address derivation v1";

/**
 * Shielded (Anoma) balance + send. Gated to ANOMA_CHAIN_ID (default BSC
 * mainnet = 56, the only chain Anoma's open backend currently lists) —
 * real funds.
 */
export function ShieldedTransfer() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { signMessageAsync, isPending: isSigning } = useSignMessage();

  const [ready, setReady] = useState(false);
  const [balances, setBalances] = useState<AnomaBalance[]>([]);
  const [resources, setResources] = useState<
    Awaited<ReturnType<typeof getAnomaBalances>>["resources"]
  >([]);
  const [chains, setChains] = useState<
    Awaited<ReturnType<typeof getAnomaChains>>
  >([]);
  const [payAddress, setPayAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [tokenNetwork, setTokenNetwork] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onAnomaChain = chainId === ANOMA_CHAIN_ID;
  const onBscTestnet = chainId === bscTestnet.id;

  async function unlock() {
    setError("");
    setStatus("Deriving shielded identity…");
    try {
      if (!address) throw new Error("Connect your wallet first.");
      const signature = await signMessageAsync({
        message: ANOMA_DERIVATION_MESSAGE,
      });
      const { keyring } = deriveAnomaIdentity(signature);

      setStatus("Fetching shielded balances…");
      const { balances: b, resources: r, chains: c } =
        await getAnomaBalances(keyring);
      // Stash keyring for send flow via closure on a ref-like state.
      setKeyringRef(keyring);
      setBalances(b);
      setResources(r);
      setChains(c);
      setReady(true);
      setStatus(b.length === 0 ? "No shielded balances yet." : "");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus("");
    }
  }

  // Keyring kept in memory only — never persisted.
  const [keyringRef, setKeyringRef] = useState<
    ReturnType<typeof deriveAnomaIdentity>["keyring"] | null
  >(null);

  async function send() {
    setError("");
    setBusy(true);
    setStatus("Preparing shielded transfer…");
    try {
      if (!keyringRef) throw new Error("Unlock shielded wallet first.");
      if (!isValidPayAddress(payAddress)) {
        throw new Error("Enter a valid Anoma Pay Address.");
      }
      const balance = balances.find(
        (b) => b.token.network === tokenNetwork,
      );
      if (!balance) throw new Error("Pick a token with a balance.");
      const quantity = parseUnits(amount, balance.token.decimals);
      if (quantity <= 0n) throw new Error("Enter an amount greater than zero.");

      const chain = chains.find((c) => c.network === tokenNetwork);
      if (!chain) throw new Error("Unsupported network.");
      const token = chain.tokens.find(
        (t) => t.address.toLowerCase() === balance.token.address.toLowerCase(),
      );
      if (!token) throw new Error("Token not in chain config.");

      const { requestId } = await sendTransfer(
        keyringRef,
        chain,
        token,
        resources,
        payAddress,
        quantity,
      );

      for (;;) {
        const result = await getTransactionResult(requestId);
        setStatus(`Transfer ${result.status}${result.transactionHash ? ` — ${result.transactionHash}` : ""}`);
        if (result.status === "failed") {
          throw new Error(result.error ?? "Transfer failed.");
        }
        if (result.status === "completed") break;
        await new Promise((r) => setTimeout(r, 2000));
      }
      setStatus("Shielded transfer completed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="text-violet-700" size={20} />
        <h2 className="font-semibold text-zinc-950">Shielded payments (Anoma)</h2>
      </div>
      <p className="mt-1 text-xs leading-5 text-zinc-500">
        Private transfers via AnomaPay. Currently mainnet-only — real funds.
        Deposits and withdrawals are handled by the AnomaPay app
        (anomapay.app); BNPay does not custody or settle shielded funds.
      </p>

      {!isConnected ? (
        <p className="mt-4 text-sm text-amber-700">Connect your wallet first.</p>
      ) : onBscTestnet ? (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          You are on BNB testnet. Anoma shielded transfers are currently
          enabled on chain {ANOMA_CHAIN_ID} — switch networks to use them.
        </p>
      ) : !onAnomaChain ? (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Switch to the network Anoma supports (chain {ANOMA_CHAIN_ID}) for
          shielded payments.
        </p>
      ) : !ready ? (
        <button
          type="button"
          onClick={unlock}
          disabled={isSigning}
          className="mt-4 flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {isSigning && <LoaderCircle size={15} className="animate-spin" />}
          Unlock shielded wallet
        </button>
      ) : (
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-zinc-500">Shielded balances</p>
            {balances.length === 0 ? (
              <p className="mt-1 text-sm text-zinc-500">
                No shielded balances. Deposit via AnomaPay to receive privately.
              </p>
            ) : (
              <ul className="mt-1 space-y-1">
                {balances.map((b) => (
                  <li key={b.token.network + b.token.symbol} className="text-sm font-medium text-zinc-900">
                    {b.formatted} {b.token.symbol}{" "}
                    <span className="text-xs text-zinc-500">({b.token.network})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
            <p className="text-sm font-semibold text-zinc-900">Send shielded</p>
            <input
              value={payAddress}
              onChange={(e) => setPayAddress(e.target.value)}
              placeholder="Recipient Anoma Pay Address"
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                inputMode="decimal"
                className="w-1/2 rounded-lg border border-zinc-200 px-3 py-2 text-sm"
              />
              <select
                value={tokenNetwork}
                onChange={(e) => setTokenNetwork(e.target.value)}
                className="w-1/2 rounded-lg border border-zinc-200 px-3 py-2 text-sm"
              >
                <option value="">Token network…</option>
                {balances.map((b) => (
                  <option key={b.token.network} value={b.token.network}>
                    {b.token.symbol} ({b.token.network})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={send}
              disabled={busy || balances.length === 0}
              className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
            >
              {busy ? "Sending…" : "Send shielded transfer"}
            </button>
            <p className="text-[11px] leading-4 text-zinc-400">
              Real mainnet transaction — moves real funds. Requires BNB for gas.
            </p>
          </div>
        </div>
      )}

      {status && <p className="mt-3 text-sm text-zinc-600">{status}</p>}
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

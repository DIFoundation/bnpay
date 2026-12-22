"use client";

import { useState, type FormEvent } from "react";
import { useEncrypt, useDecryptValues } from "@zama-fhe/react-sdk";
import {
  useAccount,
  useChainId,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { parseUnits } from "viem";
import { SPENDING_GUARD_ADDRESS } from "@/lib/zama";
import { recordActivity } from "@/lib/record-activity";

const GUARD_ABI = [
  {
    type: "function",
    name: "setSpendingLimit",
    stateMutability: "nonpayable",
    inputs: [
      { name: "limit", type: "bytes32" },
      { name: "proof", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "checkSpend",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amount", type: "bytes32" },
      { name: "proof", type: "bytes" },
    ],
    outputs: [{ name: "verdictId", type: "uint256" }],
  },
  {
    type: "function",
    name: "getVerdict",
    stateMutability: "view",
    inputs: [{ name: "verdictId", type: "uint256" }],
    outputs: [
      { name: "allowed", type: "bytes32" },
      { name: "owner", type: "address" },
      { name: "nonce", type: "uint256" },
      { name: "consumed", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "consumeVerdict",
    stateMutability: "nonpayable",
    inputs: [{ name: "verdictId", type: "uint256" }],
    outputs: [{ name: "", type: "bytes32" }],
  },
  {
    type: "function",
    name: "verdictCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

const BNB_TESTNET_CHAIN_ID = 97;
const TOKEN_DECIMALS = 6;

function useGuardWrite() {
  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash ?? undefined,
  });

  return {
    isPending: isPending || isConfirming,
    txHash,
    setTxHash,
    writeContractAsync,
  };
}

async function encryptUint128(
  encrypt: ReturnType<typeof useEncrypt>["mutateAsync"],
  value: bigint,
  contractAddress: `0x${string}`,
  userAddress: `0x${string}`,
) {
  const result = await encrypt({
    values: [{ type: "euint128", value }],
    contractAddress,
    userAddress,
  });
  return {
    handle: result.encryptedValues[0] as `0x${string}`,
    proof: result.inputProof,
  };
}

export function SpendingGuard() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const encryptMutation = useEncrypt();
  const encrypt = encryptMutation.mutateAsync;

  const [limit, setLimit] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const write = useGuardWrite();
  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;
  const busy = write.isPending || encryptMutation.isPending;

  const { data: verdictCount } = useReadContract({
    address: SPENDING_GUARD_ADDRESS,
    abi: GUARD_ABI,
    functionName: "verdictCount",
    query: { enabled: isConnected },
  });

  function parseAmount(raw: string): bigint | null {
    const trimmed = raw.trim();
    if (!/^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(trimmed)) return null;
    try {
      const value = parseUnits(trimmed, TOKEN_DECIMALS);
      return value > 0n ? value : null;
    } catch {
      return null;
    }
  }

  async function handleSetLimit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!address) return setError("Connect your wallet first.");
    if (!isCorrectNetwork) return setError("Switch to BNB Smart Chain Testnet.");

    const value = parseAmount(limit);
    if (value === null) return setError("Enter a valid limit greater than zero.");

    try {
      const { handle, proof } = await encryptUint128(
        encrypt,
        value,
        SPENDING_GUARD_ADDRESS,
        address,
      );

      const hash = await write.writeContractAsync({
        address: SPENDING_GUARD_ADDRESS,
        abi: GUARD_ABI,
        functionName: "setSpendingLimit",
        args: [handle, proof],
      });

      write.setTxHash(hash);
      void recordActivity(write.writeContractAsync, {
        kind: "SPENDING_LIMIT",
        refId: hash,
        confidential: true,
      });
      setLimit("");
      setNotice("Encrypted spending limit submitted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set limit.");
    }
  }

  async function handleCheckSpend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!address) return setError("Connect your wallet first.");
    if (!isCorrectNetwork) return setError("Switch to BNB Smart Chain Testnet.");

    const value = parseAmount(amount);
    if (value === null) return setError("Enter a valid amount greater than zero.");

    try {
      const { handle, proof } = await encryptUint128(
        encrypt,
        value,
        SPENDING_GUARD_ADDRESS,
        address,
      );

      const hash = await write.writeContractAsync({
        address: SPENDING_GUARD_ADDRESS,
        abi: GUARD_ABI,
        functionName: "checkSpend",
        args: [handle, proof],
      });

      write.setTxHash(hash);
      void recordActivity(write.writeContractAsync, {
        kind: "SPENDING_CHECK",
        refId: hash,
        confidential: true,
      });
      setAmount("");
      setNotice("Encrypted spending check submitted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Spending check failed.");
    }
  }

  async function handleConsume(verdictId: bigint) {
    setError(null);
    try {
      const hash = await write.writeContractAsync({
        address: SPENDING_GUARD_ADDRESS,
        abi: GUARD_ABI,
        functionName: "consumeVerdict",
        args: [verdictId],
      });
      write.setTxHash(hash);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Consume failed.");
    }
  }

  // Discover verdict ids by scanning recent ids once count is known.
  const ids: bigint[] = [];
  if (verdictCount !== undefined) {
    const count = Number(verdictCount);
    for (let i = Math.max(0, count - 10); i < count; i++) {
      ids.push(BigInt(i));
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <p className="text-sm font-medium text-neutral-500">
          Confidential spending guard
        </p>
        <h2 className="mt-1 text-lg font-semibold text-neutral-950">
          Encrypted spending limit
        </h2>
        <p className="mt-1 text-sm leading-6 text-neutral-500">
          Set an encrypted USDC spending limit, then check proposed payments
          against it. Amounts are processed inside FHE — the contract never
          sees plaintext values.
        </p>
      </div>

      <div className="mt-4 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-500">
        Contract:{" "}
        <a
          href={`https://testnet.bscscan.com/address/${SPENDING_GUARD_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          className="break-all font-mono text-neutral-700 underline"
        >
          {SPENDING_GUARD_ADDRESS}
        </a>
      </div>

      <form onSubmit={handleSetLimit} className="mt-5 space-y-3">
        <label className="block text-sm font-medium text-neutral-700">
          Set encrypted spending limit
          <div className="mt-2 flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
            <input
              type="number"
              min="0.000001"
              step="0.000001"
              inputMode="decimal"
              placeholder="0.00"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              disabled={busy}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none disabled:opacity-50"
              required
            />
            <span className="px-4 text-sm font-medium text-neutral-500">
              USDC
            </span>
          </div>
        </label>
        <button
          type="submit"
          disabled={busy || !isConnected || !isCorrectNetwork || !limit.trim()}
          className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Encrypting and submitting..." : "Set encrypted limit"}
        </button>
      </form>

      <form onSubmit={handleCheckSpend} className="mt-4 space-y-3">
        <label className="block text-sm font-medium text-neutral-700">
          Check a payment amount
          <div className="mt-2 flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
            <input
              type="number"
              min="0.000001"
              step="0.000001"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={busy}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none disabled:opacity-50"
              required
            />
            <span className="px-4 text-sm font-medium text-neutral-500">
              USDC
            </span>
          </div>
        </label>
        <button
          type="submit"
          disabled={busy || !isConnected || !isCorrectNetwork || !amount.trim()}
          className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Encrypting and submitting..." : "Check spending"}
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
      {notice && (
        <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
          {write.txHash && (
            <a
              href={`https://testnet.bscscan.com/tx/${write.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="ml-2 break-all text-xs text-emerald-700 underline"
            >
              View tx
            </a>
          )}
        </div>
      )}

      {ids.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-medium text-neutral-500">
            Recent verdicts (decrypt to reveal allow/deny)
          </p>
          {ids.map((id) => (
            <VerdictRow
              key={id.toString()}
              verdictId={id}
              onConsume={handleConsume}
              busy={busy}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function VerdictRow({
  verdictId,
  onConsume,
  busy,
}: {
  verdictId: bigint;
  onConsume: (id: bigint) => void;
  busy: boolean;
}) {
  const { address } = useAccount();

  const { data: verdict } = useReadContract({
    address: SPENDING_GUARD_ADDRESS,
    abi: GUARD_ABI,
    functionName: "getVerdict",
    args: [verdictId],
    query: { enabled: Boolean(address) },
  });

  const decrypt = useDecryptValues(
    verdict
      ? [
          {
            encryptedValue: verdict[0] as `0x${string}`,
            contractAddress: SPENDING_GUARD_ADDRESS,
          },
        ]
      : [],
    { enabled: Boolean(verdict && address) },
  );

  const allowedValue = verdict
    ? decrypt.data?.[verdict[0] as `0x${string}`]
    : undefined;

  const verdictText =
    allowedValue === undefined
      ? "Encrypted"
      : allowedValue === true || allowedValue === 1n || allowedValue === 1
        ? "ALLOWED"
        : "DENIED";

  const verdictColor =
    allowedValue === undefined
      ? "text-neutral-500"
      : verdictText === "ALLOWED"
        ? "text-emerald-700"
        : "text-red-700";

  const consumed = verdict?.[3] === true;
  const isOwner =
    verdict && address && verdict[1].toLowerCase() === address.toLowerCase();

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-neutral-900">
          Verdict #{verdictId.toString()}
        </p>
        <p className={`mt-0.5 text-xs font-semibold ${verdictColor}`}>
          {verdictText}
          {consumed ? " · consumed" : ""}
        </p>
      </div>

      {isOwner && !consumed && (
        <button
          type="button"
          onClick={() => onConsume(verdictId)}
          disabled={busy}
          className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
        >
          Consume
        </button>
      )}
    </div>
  );
}

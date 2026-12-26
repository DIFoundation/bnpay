"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAccount, useChainId, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { isAddress, parseUnits } from "viem";
import { recordActivity } from "@/lib/record-activity";

export const PUBLIC_USDC = "0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC" as const;

const TOKEN_DECIMALS = 6;
const BNB_TESTNET_CHAIN_ID = 97;

const erc20Abi = [
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

interface PublicTransferFormProps {
  initialRecipient?: string;
  initialAmount?: string;
  amountLocked?: boolean;
  recipientLocked?: boolean;
  onSuccess?: (txHash: string) => void;
}

export function PublicTransferForm({
  initialRecipient = "",
  initialAmount = "",
  amountLocked = false,
  recipientLocked = false,
  onSuccess,
}: PublicTransferFormProps = {}) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const [recipient, setRecipient] = useState(initialRecipient);
  const [amount, setAmount] = useState(initialAmount);
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { writeContractAsync, isPending: isSending } = useWriteContract();

  const { data: balance } = useReadContract({
    address: PUBLIC_USDC,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const { data: receipt, isLoading: isConfirming } =
    useWaitForTransactionReceipt({
      hash: txHash ?? undefined,
    });

  // Notify only after the transfer is confirmed onchain.
  const notifiedRef = useRef<string | null>(null);
  useEffect(() => {
    if (
      txHash &&
      receipt?.status === "success" &&
      notifiedRef.current !== txHash
    ) {
      notifiedRef.current = txHash;
      onSuccess?.(txHash);
    }
  }, [txHash, receipt, onSuccess]);

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;
  const isPending = isSending || isConfirming;

  function formatBalance(value: bigint | undefined) {
    if (value === undefined) return "—";
    const whole = value / 10n ** BigInt(TOKEN_DECIMALS);
    const frac = (value % 10n ** BigInt(TOKEN_DECIMALS))
      .toString()
      .padStart(TOKEN_DECIMALS, "0")
      .replace(/0+$/, "");
    return frac ? `${whole}.${frac}` : `${whole}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setTxHash(null);

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }

    if (!isCorrectNetwork) {
      setError("Switch to BNB Smart Chain Testnet.");
      return;
    }

    const normalizedRecipient = recipient.trim();

    if (!isAddress(normalizedRecipient)) {
      setError("Enter a valid EVM wallet address.");
      return;
    }

    if (normalizedRecipient.toLowerCase() === address.toLowerCase()) {
      setError("You cannot send a payment to your own wallet.");
      return;
    }

    let rawAmount: bigint;
    try {
      rawAmount = parseUnits(amount.trim(), TOKEN_DECIMALS);
    } catch {
      setError("Enter a valid amount.");
      return;
    }

    if (rawAmount <= 0n) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (balance !== undefined && rawAmount > balance) {
      setError("Insufficient USDCMock balance.");
      return;
    }

    try {
      const hash = await writeContractAsync({
        address: PUBLIC_USDC,
        abi: erc20Abi,
        functionName: "transfer",
        args: [normalizedRecipient, rawAmount],
      });

      void recordActivity(writeContractAsync, {
        kind: "PUBLIC_TRANSFER",
        refId: hash,
        counterparty: normalizedRecipient as `0x${string}`,
        amount: rawAmount,
        pair: true,
      });

      setTxHash(hash);
      if (!recipientLocked) setRecipient("");
      if (!amountLocked) setAmount("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Public transfer failed. Please try again.",
      );
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <p className="text-sm font-medium text-neutral-500">Public payments</p>

        <h2 className="mt-1 text-lg font-semibold text-neutral-950">
          Send a public payment
        </h2>

        <p className="mt-1 text-sm leading-6 text-neutral-500">
          Send USDCMock on BNB Smart Chain Testnet. The recipient, token and
          amount are publicly visible onchain.
        </p>
      </div>

      {isConnected && (
        <p className="mt-3 text-xs text-neutral-500">
          Your USDCMock balance: {formatBalance(balance)} USDC
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="public-recipient"
            className="mb-2 block text-sm font-medium text-neutral-700"
          >
            Recipient wallet address
          </label>

          <input
            id="public-recipient"
            type="text"
            placeholder="0x..."
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            disabled={isPending || recipientLocked}
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border border-neutral-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-neutral-500 disabled:opacity-50"
            required
          />
        </div>

        <div>
          <label
            htmlFor="public-amount"
            className="mb-2 block text-sm font-medium text-neutral-700"
          >
            Amount to send
          </label>

          <div className="flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
            <input
              id="public-amount"
              type="number"
              min="0.000001"
              step="0.000001"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isPending || amountLocked}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none disabled:opacity-50"
              required
            />

            <span className="px-4 text-sm font-medium text-neutral-500">
              USDC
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
            !recipient.trim() ||
            !amount.trim()
          }
          className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Sending..." : "Send public payment"}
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
            {isConfirming
              ? "Transaction submitted — waiting for confirmation..."
              : "Public transfer confirmed."}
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

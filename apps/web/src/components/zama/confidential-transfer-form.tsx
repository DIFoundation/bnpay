"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useConfidentialTransfer } from "@zama-fhe/react-sdk";
import { isAddress, parseUnits } from "viem";
import {
  useAccount,
  useChainId,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { recordActivity } from "@/lib/record-activity";

interface ConfidentialTransferFormProps {
  initialRecipient?: string;
  initialAmount?: string;
  amountLocked?: boolean;
  recipientLocked?: boolean;
  onSuccess?: (txHash: string) => void;
}

const CONFIDENTIAL_USDC =
  "0xbD875FBC6048461f703691793049Da082CeF9e78" as const;

const TOKEN_DECIMALS = 6;
const BNB_TESTNET_CHAIN_ID = 97;

export function ConfidentialTransferForm({
  initialRecipient = "",
  initialAmount = "",
  amountLocked = false,
  recipientLocked = false,
  onSuccess,
}: ConfidentialTransferFormProps) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const [recipient, setRecipient] = useState(initialRecipient);
  const [amount, setAmount] = useState(initialAmount);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { writeContractAsync } = useWriteContract();

  const {
    mutateAsync: transfer,
    isPending,
  } = useConfidentialTransfer({
    address: CONFIDENTIAL_USDC,
  });

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;

  const { data: receipt } = useWaitForTransactionReceipt({
    hash: (txHash as `0x${string}` | null) ?? undefined,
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

    try {
      const rawAmount = parseUnits(amount.trim(), TOKEN_DECIMALS);

      if (rawAmount <= 0n) {
        setError("Enter an amount greater than zero.");
        return;
      }

      const result = await transfer({
        to: normalizedRecipient,
        amount: rawAmount,
      });

      void recordActivity(writeContractAsync, {
        kind: "CONFIDENTIAL_TRANSFER",
        refId: result.txHash as `0x${string}`,
        counterparty: normalizedRecipient as `0x${string}`,
        confidential: true,
        pair: true,
      });

      setTxHash(result.txHash);
      setRecipient("");
      setAmount("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Confidential transfer failed. Please try again.",
      );
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <p className="text-sm font-medium text-neutral-500">
          Private payments
        </p>

        <h2 className="mt-1 text-lg font-semibold text-neutral-950">
          Review and send confidential payment
        </h2>

        <p className="mt-1 text-sm leading-6 text-neutral-500">
          Send cUSDC to another wallet without revealing the transfer amount
          onchain.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="confidential-recipient"
            className="mb-2 block text-sm font-medium text-neutral-700"
          >
            Recipient wallet address
          </label>

          <input
            id="confidential-recipient"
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
            htmlFor="confidential-amount"
            className="mb-2 block text-sm font-medium text-neutral-700"
          >
            Amount to send
          </label>

          <div className="flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
            <input
              id="confidential-amount"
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
              cUSDC
            </span>
          </div>

          <p className="mt-2 text-xs text-neutral-400">
            {amountLocked
              ? "Amount fixed by the payment request."
              : "Maximum precision: 6 decimal places."}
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
          {isPending ? "Encrypting and sending..." : "Send privately"}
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
            Confidential transfer submitted successfully.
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

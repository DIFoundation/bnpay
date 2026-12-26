"use client";

import { useState, type FormEvent } from "react";
import {
  useAccount,
  useChainId,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { parseUnits, type Hex } from "viem";
import { PAYMENT_REQUEST_ABI, PAYMENT_REQUEST_ADDRESS } from "@/lib/payment-requests";
import { PUBLIC_USDC } from "@/lib/payment-request";

const TOKEN_DECIMALS = 6;
const BNB_TESTNET_CHAIN_ID = 97;

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

interface PublicRequestPaymentProps {
  initialRecipient?: string;
  /** bytes32 request key (keccak256 of the requestId string). */
  requestId: Hex;
  /** Locked display amount (e.g. "12.5") or empty for payer-chosen. */
  fixedAmount?: string;
  onPaid?: (txHash: string) => void;
}

/**
 * Pays a public payment request atomically: approves the PaymentRequest
 * contract once, then a single payPublic tx moves the funds AND marks the
 * request paid — the link goes inactive in the same transaction.
 */
export function PublicRequestPayment({
  initialRecipient,
  requestId,
  fixedAmount,
  onPaid,
}: PublicRequestPaymentProps) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [amount, setAmount] = useState(fixedAmount ?? "");
  const [step, setStep] = useState<"idle" | "approve" | "pay" | "done">("idle");
  const [txHash, setTxHash] = useState<Hex | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [recipient, setRecipient] = useState(initialRecipient);

  const { data: balance } = useReadContract({
    address: PUBLIC_USDC,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const { data: allowance } = useReadContract({
    address: PUBLIC_USDC,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, PAYMENT_REQUEST_ADDRESS] : undefined,
    query: { enabled: Boolean(address) },
  });

  const isCorrectNetwork = chainId === BNB_TESTNET_CHAIN_ID;
  const amountLocked = Boolean(fixedAmount);
  const busy = step === "approve" || step === "pay";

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

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }
    if (!isCorrectNetwork) {
      setError("Switch to BNB Smart Chain Testnet.");
      return;
    }
    if (!publicClient) {
      setError("RPC not ready. Try again.");
      return;
    }

    const normalizedRecipient = recipient?.trim() || "";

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
      // One-time approval so payPublic can pull the tokens.
      if (allowance === undefined || allowance < rawAmount) {
        setStep("approve");
        const approveHash = await writeContractAsync({
          address: PUBLIC_USDC,
          abi: erc20Abi,
          functionName: "approve",
          args: [PAYMENT_REQUEST_ADDRESS, rawAmount],
        });
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
      }

      setStep("pay");
      const hash = await writeContractAsync({
        address: PAYMENT_REQUEST_ADDRESS,
        abi: PAYMENT_REQUEST_ABI,
        functionName: "payPublic",
        args: [requestId, PUBLIC_USDC, rawAmount],
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        setError("Payment transaction reverted.");
        setStep("idle");
        return;
      }
      setTxHash(hash);
      setStep("done");
      onPaid?.(hash);
    } catch (err) {
      setStep("idle");
      setError(
        err instanceof Error
          ? err.message
          : "Payment failed. Please try again.",
      );
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <p className="text-sm font-medium text-neutral-500">Public payment</p>
        <h2 className="mt-1 text-lg font-semibold text-neutral-950">
          Pay this request
        </h2>
        <p className="mt-1 text-sm leading-6 text-neutral-500">
          USDCMock is transferred and the request is marked paid in a single
          transaction — one signature, and this link becomes inactive.
        </p>
      </div>

      {isConnected && (
        <p className="mt-3 text-xs text-neutral-500">
          Your USDCMock balance: {formatBalance(balance)} USDC
        </p>
      )}

      {step !== "done" ? (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!amountLocked && (
            <div>
              <label
                htmlFor="request-pay-amount"
                className="mb-2 block text-sm font-medium text-neutral-700"
              >
                Amount to send
              </label>
              <div className="flex items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
                <input
                  id="request-pay-amount"
                  type="number"
                  min="0.000001"
                  step="0.000001"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  disabled={busy}
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm outline-none disabled:opacity-50"
                  required
                />
                <span className="px-4 text-sm font-medium text-neutral-500">
                  USDC
                </span>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !isConnected || !isCorrectNetwork || !amount.trim()}
            className="w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {step === "approve"
              ? "Approving USDCMock…"
              : step === "pay"
                ? "Paying and closing request…"
                : "Pay request"}
          </button>
        </form>
      ) : (
        <div className="mt-4 rounded-xl bg-emerald-50 p-3">
          <p className="text-sm font-medium text-emerald-800">
            Request paid — this link is now inactive.
          </p>
          {txHash && (
            <a
              href={`https://testnet.bscscan.com/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block break-all text-xs text-emerald-700 underline"
            >
              View transaction: {txHash}
            </a>
          )}
        </div>
      )}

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
    </section>
  );
}

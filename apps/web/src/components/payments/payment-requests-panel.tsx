"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { Copy, ExternalLink, RefreshCw } from "lucide-react";
import { hexToString, type Hex } from "viem";
import {
  PAYMENT_REQUEST_ABI,
  PAYMENT_REQUEST_ADDRESS,
} from "@/lib/payment-requests";

const ZERO_HASH =
  "0x0000000000000000000000000000000000000000000000000000000000000000" as Hex;

interface RequestRow {
  key: string;
  /** bytes32 request key onchain. */
  id: Hex;
  role: "requester" | "payer";
  requester: string;
  amount: bigint;
  tokenKind: number;
  status: number;
  expiresAt: bigint;
  /** base64url-encoded signed request payload from chain */
  encoded: string;
}

const STATUS_LABELS: Record<number, string> = {
  0: "Unknown",
  1: "Pending",
  2: "Paid",
  3: "Cancelled",
};

export function PaymentRequestsPanel() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!address || !publicClient) {
        setRows([]);
        return;
      }
      const userAddress = address;
      let cancelled = false;
      setLoading(true);

      async function load() {
        try {
          const [mine, paying] = await Promise.all([
            publicClient!.readContract({
              address: PAYMENT_REQUEST_ADDRESS,
              abi: PAYMENT_REQUEST_ABI,
              functionName: "getUserRequests",
              args: [userAddress, 0n, 50n],
            }),
            publicClient!.readContract({
              address: PAYMENT_REQUEST_ADDRESS,
              abi: PAYMENT_REQUEST_ABI,
              functionName: "getPayerRequests",
              args: [userAddress, 0n, 50n],
            }),
          ]);

          const ids = [
            ...new Set(
              [...(mine as `0x${string}`[]), ...(paying as `0x${string}`[])].filter(
                Boolean,
              ),
            ),
          ];
          const records = await Promise.all(
            ids.map((id) =>
              publicClient!.readContract({
                address: PAYMENT_REQUEST_ADDRESS,
                abi: PAYMENT_REQUEST_ABI,
                functionName: "getRequest",
                args: [id],
              }).catch(() => null),
            ),
          );

          if (cancelled) return;
          const userSet = new Set((mine as string[]).map((x) => x.toLowerCase()));
          const payerSet = new Set((paying as string[]).map((x) => x.toLowerCase()));

          const out: RequestRow[] = [];
          records.forEach((r) => {
            if (!r) return;
            const rec = r as unknown as {
              id: `0x${string}`;
              requester: `0x${string}`;
              payer: `0x${string}`;
              amount: bigint;
              tokenKind: number;
              expiresAt: bigint;
              status: number;
              payload: `0x${string}`;
            };
            const idLower = rec.id.toLowerCase();
            // A user can be both requester and payer — show each role once.
            if (userSet.has(idLower)) {
              out.push({
                key: `req-${rec.id}`,
                id: rec.id,
                role: "requester",
                requester: rec.requester,
                amount: rec.amount,
                tokenKind: rec.tokenKind,
                status: rec.status,
                expiresAt: rec.expiresAt,
                encoded: hexToString(rec.payload),
              });
            }
            if (payerSet.has(idLower)) {
              out.push({
                key: `pay-${rec.id}`,
                id: rec.id,
                role: "payer",
                requester: rec.requester,
                amount: rec.amount,
                tokenKind: rec.tokenKind,
                status: rec.status,
                expiresAt: rec.expiresAt,
                encoded: hexToString(rec.payload),
              });
            }
          });
          setRows(out);
        } catch {
          if (!cancelled) setRows([]);
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, 0);
    return () => window.clearTimeout(id);
  }, [address, publicClient, refreshKey]);

  if (!isConnected) return null;

  async function copy(encoded: string, key: string) {
    await navigator.clipboard.writeText(
      `${window.location.origin}/pay?request=${encoded}`,
    );
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  }

  // Requester confirms receipt (mainly for confidential payments, which
  // settle offchain). One signature; the request then goes inactive.
  async function confirmPaid(r: RequestRow) {
    setConfirmingKey(r.key);
    try {
      const hash = await writeContractAsync({
        address: PAYMENT_REQUEST_ADDRESS,
        abi: PAYMENT_REQUEST_ABI,
        functionName: "markPaid",
        args: [r.id, ZERO_HASH],
      });
      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }
      setRefreshKey((k) => k + 1);
    } catch {
      // User rejected or tx failed — leave status unchanged.
    } finally {
      setConfirmingKey(null);
    }
  }

  const amountLabel = (r: RequestRow) =>
    r.amount > 0n
      ? `${(Number(r.amount) / 1_000_000).toLocaleString()} ${r.tokenKind === 0 ? "USDC" : "cUSDC"}`
      : "any amount";

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-zinc-950">Payment requests</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Requests are stored onchain — visible to both requester and payer.
            Public requests close automatically on payment; confidential
            requests are confirmed by the requester once funds arrive.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="mt-4 text-sm text-zinc-500">Loading requests…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          No requests yet. Create one under Receive, or open a request link
          to appear here as payer.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((r) => {
            const url = `/pay?request=${r.encoded}`;
            const unpaid = r.status !== 2 && r.status !== 3;
            return (
              <div
                key={r.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900">
                    {r.role === "requester" ? "Requested by you" : "Request to pay"}
                    {" · "}
                    {amountLabel(r)}
                    {r.tokenKind === 0 ? " (public)" : " (confidential)"}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500">
                    from {r.requester}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      r.status === 2
                        ? "bg-emerald-100 text-emerald-800"
                        : r.status === 3
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {STATUS_LABELS[r.status] ?? "Unknown"}
                  </span>

                  {r.role === "requester" && r.status === 2 ? (
                    <button
                      type="button"
                      onClick={() => void confirmPaid(r)}
                      disabled={confirmingKey === r.key}
                      className={`${r.status === 2 ? "block" : "hidden"} rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50`}
                    >
                      {confirmingKey === r.key ? "Confirming…" : "Confirm paid"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => copy(r.encoded, r.key)}
                      className={`${r.role === "payer" && !unpaid ? "hidden" : "flex"} items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100`}
                    >
                      {copiedKey === r.key ? "Copied" : "Copy link"}
                      {copiedKey === r.key ? null : <Copy size={12} />}
                    </button>
                  )}

                  {r.role === "payer" && unpaid ? (
                    <Link
                      href={url}
                      className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      Pay
                    </Link>
                  ) : null}

                  <Link
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open request"
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
                  >
                    <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

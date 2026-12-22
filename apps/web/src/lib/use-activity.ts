"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";
import {
  loadPaymentHistory,
  updatePaymentStatus,
  type RecordedPayment,
} from "@/lib/transaction-history";
import {
  fetchRegistryActivity,
  type RegistryEntry,
} from "@/lib/activity-registry";

export type ActivityEntry =
  | { source: "local"; payment: RecordedPayment }
  | { source: "registry"; entry: RegistryEntry };

export function useActivity() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [local, setLocal] = useState<RecordedPayment[]>([]);
  const [registry, setRegistry] = useState<RegistryEntry[]>([]);
  const localRef = useRef<RecordedPayment[]>([]);

  const refresh = useCallback(async () => {
    if (!address) {
      localRef.current = [];
      setLocal([]);
      setRegistry([]);
      return;
    }

    const records = loadPaymentHistory(address);
    localRef.current = records;
    setLocal(records);

    if (publicClient) {
      try {
        setRegistry(await fetchRegistryActivity(publicClient, address));
      } catch {
        setRegistry([]);
      }
    }
  }, [address, publicClient]);

  useEffect(() => {
    const id = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(id);
  }, [refresh]);

  // Poll receipts for pending local records.
  useEffect(() => {
    const walletAddress = address;
    const client = publicClient;
    if (!walletAddress || !client) return;

    let cancelled = false;

    async function poll() {
      if (!walletAddress || !client) return;
      const pending = localRef.current.filter((p) => p.status === "pending");
      if (pending.length === 0) return;

      let changed = false;
      for (const payment of pending) {
        try {
          const receipt = await client.getTransactionReceipt({
            hash: payment.txHash,
          });
          if (cancelled) return;
          const status =
            receipt.status === "success" ? "confirmed" : "failed";
          updatePaymentStatus(walletAddress, payment.id, status);
          changed = true;
        } catch {
          // keep pending
        }
      }
      if (changed && !cancelled) void refresh();
    }

    void poll();
    const interval = window.setInterval(() => void poll(), 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [address, publicClient, refresh]);

  const entries: ActivityEntry[] = [
    ...local.map((payment) => ({ source: "local" as const, payment })),
    ...registry.map((entry) => ({ source: "registry" as const, entry })),
  ];

  return { entries, isConnected: Boolean(isConnected && address), address };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";
import {
  fetchRegistryActivity,
  type RegistryEntry,
} from "@/lib/activity-registry";

/**
 * Activity is read exclusively from the onchain ActivityRegistry —
 * no device-local storage. Entries are written by recordActivity()
 * after each transfer/guard action (best-effort).
 */
export function useActivity() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [registry, setRegistry] = useState<RegistryEntry[]>([]);

  const refresh = useCallback(async () => {
    if (!address || !publicClient) {
      setRegistry([]);
      return;
    }

    try {
      setRegistry(await fetchRegistryActivity(publicClient, address));
    } catch {
      setRegistry([]);
    }
  }, [address, publicClient]);

  useEffect(() => {
    const id = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(id);
  }, [refresh]);

  return {
    entries: registry,
    isConnected: Boolean(isConnected && address),
    address,
    refresh,
  };
}

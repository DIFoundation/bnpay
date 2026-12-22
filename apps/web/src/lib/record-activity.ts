"use client";

import type { Address, Hex } from "viem";
import {
  ACTIVITY_REGISTRY_ABI,
  ACTIVITY_REGISTRY_ADDRESS,
  REGISTRY_KIND,
  REGISTRY_PRIVACY,
} from "@/lib/activity-registry";

export type RecordableKind = keyof typeof REGISTRY_KIND;

/**
 * Best-effort onchain activity record. Never throws — activity logging
 * must not break the main payment flow.
 */
export async function recordActivity(
  writeContractAsync: (args: {
    address: Address;
    abi: typeof ACTIVITY_REGISTRY_ABI;
    functionName: "record" | "recordPair";
    args: [number, Hex, Address, bigint, number];
  }) => Promise<Hex>,
  params: {
    kind: RecordableKind;
    refId: Hex;
    counterparty?: Address;
    amount?: bigint;
    confidential?: boolean;
    /** Write entries for both sender and recipient (transfers only). */
    pair?: boolean;
  },
): Promise<void> {
  try {
    const twoSided =
      params.pair === true &&
      params.counterparty !== undefined &&
      (params.kind === "PUBLIC_TRANSFER" ||
        params.kind === "CONFIDENTIAL_TRANSFER");

    await writeContractAsync({
      address: ACTIVITY_REGISTRY_ADDRESS,
      abi: ACTIVITY_REGISTRY_ABI,
      functionName: twoSided ? "recordPair" : "record",
      args: [
        REGISTRY_KIND[params.kind],
        params.refId,
        params.counterparty ?? "0x0000000000000000000000000000000000000000",
        params.confidential ? 0n : (params.amount ?? 0n),
        params.confidential
          ? REGISTRY_PRIVACY.CONFIDENTIAL
          : REGISTRY_PRIVACY.PUBLIC,
      ],
    });
  } catch {
    // Activity recording is best-effort.
  }
}

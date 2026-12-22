export type RecordedPaymentType = "public" | "confidential";
export type RecordedPaymentStatus = "pending" | "confirmed" | "failed";

export interface RecordedPayment {
  id: string;
  type: RecordedPaymentType;
  tokenLabel: string;
  counterparty: `0x${string}`;
  amount: string | null;
  txHash: `0x${string}`;
  timestamp: number;
  status: RecordedPaymentStatus;
}

const STORAGE_PREFIX = "bnpay:payments:";
const MAX_RECORDS = 100;

function storageKey(address: string) {
  return `${STORAGE_PREFIX}${address.toLowerCase()}`;
}

export function loadPaymentHistory(address: string): RecordedPayment[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(storageKey(address));
    if (!raw) return [];

    const parsed = JSON.parse(raw) as RecordedPayment[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordPayment(
  address: string,
  payment: Omit<RecordedPayment, "id" | "timestamp" | "status">,
): RecordedPayment {
  const record: RecordedPayment = {
    ...payment,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    status: "pending",
  };

  if (typeof window === "undefined") return record;

  try {
    const history = [record, ...loadPaymentHistory(address)].slice(
      0,
      MAX_RECORDS,
    );
    window.localStorage.setItem(
      storageKey(address),
      JSON.stringify(history),
    );
  } catch {
    // Storage may be unavailable (private mode, quota); recording is best-effort.
  }

  return record;
}

export function updatePaymentStatus(
  address: string,
  id: string,
  status: RecordedPaymentStatus,
): void {
  if (typeof window === "undefined") return;

  try {
    const history = loadPaymentHistory(address).map((record) =>
      record.id === id ? { ...record, status } : record,
    );
    window.localStorage.setItem(
      storageKey(address),
      JSON.stringify(history),
    );
  } catch {
    // Ignore storage failures.
  }
}

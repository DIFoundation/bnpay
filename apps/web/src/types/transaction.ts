export type TransactionType = "received" | "sent";

export type TransactionStatus =
  | "completed"
  | "pending"
  | "failed";

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  counterparty: string;
  amount: number;
  currency: "NGN" | "USDT" | "BNB";
  date: string;
  status: TransactionStatus;
  privacy: "public" | "private";
}
import type { Transaction } from "@/types/transaction";

export const demoAccount = {
  name: "Ibrahim",
  initials: "IA",
  balance: 2450000,
  currency: "NGN" as const,
  network: "BNB Smart Chain",
  connected: false,
};

export const demoTransactions: Transaction[] = [
  {
    id: "BNP-001",
    type: "received",
    description: "Payment received",
    counterparty: "Adewale",
    amount: 50000,
    currency: "NGN",
    date: "Today, 09:42",
    status: "completed",
    privacy: "public",
  },
  {
    id: "BNP-002",
    type: "sent",
    description: "Transfer",
    counterparty: "Oluwaseun",
    amount: 12500,
    currency: "NGN",
    date: "Yesterday, 16:20",
    status: "completed",
    privacy: "public",
  },
  {
    id: "BNP-003",
    type: "received",
    description: "Payment received",
    counterparty: "Merchant",
    amount: 25000,
    currency: "NGN",
    date: "Dec 18, 11:15",
    status: "completed",
    privacy: "private",
  },
  {
    id: "BNP-004",
    type: "sent",
    description: "Payment",
    counterparty: "BNPay Demo Store",
    amount: 8000,
    currency: "NGN",
    date: "Dec 17, 14:05",
    status: "pending",
    privacy: "public",
  },
];
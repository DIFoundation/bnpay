import { Activity } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";

export default function ActivityPage() {
  return (
    <ComingSoon
      title="Transaction activity"
      description="Review your payment history and financial activity."
      icon={Activity}
      features={[
        "Transaction history",
        "Payment status tracking",
        "Transaction receipts",
        "Network transaction references",
        "Public and private activity indicators",
      ]}
    />
  );
}
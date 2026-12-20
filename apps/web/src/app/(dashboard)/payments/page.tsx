import { ArrowLeftRight } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";

export default function PaymentsPage() {
  return (
    <ComingSoon
      title="Payments"
      description="Send, receive and request payments through BNPay."
      icon={ArrowLeftRight}
      features={[
        "Wallet-to-wallet transfers",
        "Payment requests",
        "Payment links",
        "QR-based payments",
        "Public and shielded payment options",
      ]}
    />
  );
}
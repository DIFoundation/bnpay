import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";

export default function SettingsPage() {
  return (
    <ComingSoon
      title="Settings"
      description="Manage your BNPay account and application preferences."
      icon={Settings}
      features={[
        "Account preferences",
        "Wallet management",
        "Privacy preferences",
        "Security and authorization",
        "Notifications",
      ]}
    />
  );
}
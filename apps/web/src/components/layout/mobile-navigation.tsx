"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Download,
  ArrowLeftRight,
  LayoutDashboard,
  Wallet,
} from "lucide-react";

const items = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Receive", href: "/receive", icon: Download },
  { label: "Payments", href: "/payments", icon: ArrowLeftRight },
  { label: "Activity", href: "/activity", icon: Activity },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
      {items.map(({ label, href, icon: Icon }) => {
        const active = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${
              active ? "text-amber-700" : "text-zinc-400"
            }`}
          >
            <Icon size={21} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
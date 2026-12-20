"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Download,
  ArrowLeftRight,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Receive", href: "/receive", icon: Download },
  { label: "Payments", href: "/payments", icon: ArrowLeftRight },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface AppSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function AppSidebar({
  mobileOpen = false,
  onClose,
}: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0B90B] text-zinc-950">
              <Wallet size={22} strokeWidth={2.5} />
            </span>
            <span className="text-xl font-bold tracking-tight text-zinc-950">
              BNPay
            </span>
          </Link>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[11px] font-semibold tracking-[0.14em] text-zinc-400 uppercase">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map(({ label, href, icon: Icon }) => {
              const active = pathname === href;

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-amber-50 text-zinc-950"
                      : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-950"
                  }`}
                >
                  <Icon
                    size={19}
                    className={active ? "text-amber-600" : ""}
                  />
                  {label}
                  {active && (
                    <span className="ml-auto h-5 w-1 rounded-full bg-[#F0B90B]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck size={18} className="text-amber-700" />
              <span className="text-sm font-semibold text-zinc-900">
                Privacy first
              </span>
            </div>
            <p className="text-xs leading-5 text-zinc-600">
              Your financial privacy should be your choice.
            </p>
            <span className="mt-3 inline-flex rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-amber-800">
              Zama confidential transfers active
            </span>
          </div>

          <p className="mt-5 px-2 text-[11px] text-zinc-400">
            BNPay · Development preview
          </p>
        </div>
      </aside>
    </>
  );
}
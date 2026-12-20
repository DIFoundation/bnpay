"use client";

import { Bell, Menu, Search } from "lucide-react";

interface AppHeaderProps {
  onMenuClick: () => void;
}

export function AppHeader({ onMenuClick }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-xl p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 sm:flex">
          <Search size={17} className="text-zinc-400" />
          <span className="text-sm text-zinc-400">
            Search BNPay
          </span>
          <span className="ml-8 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] text-zinc-400">
            ⌘ K
          </span>
        </div>

        <span className="text-sm font-medium text-zinc-700 sm:hidden">
          BNPay
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 sm:block">
          Demo environment
        </span>

        <button
          aria-label="Notifications"
          className="relative rounded-xl border border-zinc-200 p-2.5 text-zinc-600 hover:bg-zinc-50"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
          IA
        </div>
      </div>
    </header>
  );
}
"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileNavigation } from "@/components/layout/mobile-navigation";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <AppSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <AppHeader onMenuClick={() => setMobileOpen(true)} />

        <main className="mx-auto min-h-[calc(100vh-5rem)] max-w-[1600px] px-4 py-6 pb-28 sm:px-8 lg:px-10 lg:pb-10">
          {children}
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}
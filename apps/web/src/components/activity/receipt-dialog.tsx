"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { ReceiptView } from "@/components/activity/receipt-view";

export function ReceiptDialog({
  txHash,
  children,
}: {
  txHash: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <span onClick={() => setOpen(true)} className="cursor-pointer">
        {children}
      </span>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt"
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-zinc-50 p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close receipt"
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200"
              >
                <X size={18} />
              </button>
            </div>
            <ReceiptView txHash={txHash} />
          </div>
        </div>
      )}
    </>
  );
}

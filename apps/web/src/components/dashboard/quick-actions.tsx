import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  QrCode,
} from "lucide-react";

const actions = [
  {
    label: "Send",
    description: "Transfer funds",
    href: "/payments",
    icon: ArrowUpRight,
  },
  {
    label: "Receive",
    description: "Receive payments",
    href: "/receive",
    icon: ArrowDownLeft,
  },
  {
    label: "Scan QR",
    description: "Pay with QR",
    href: "/pay",
    icon: QrCode,
  },
  {
    label: "Request",
    description: "Request money",
    href: "/receive#request-payment",
    icon: HandCoins,
  },
];

export function QuickActions() {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-zinc-900">
          Quick actions
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          Your everyday payment shortcuts
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map(({ label, description, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-zinc-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-sm"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:bg-[#F0B90B] group-hover:text-zinc-950">
              <Icon size={21} />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900">
              {label}
            </h3>
            <p className="mt-1 text-[11px] text-zinc-500">
              {description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
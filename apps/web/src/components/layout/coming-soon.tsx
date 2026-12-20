import type { LucideIcon } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description: string;
  icon: LucideIcon;
  features: string[];
}

export function ComingSoon({
  title,
  description,
  icon: Icon,
  features,
}: ComingSoonProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-sm text-zinc-500">BNPay workspace</p>
        <h1 className="mt-1 text-2xl font-bold text-zinc-950 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          {description}
        </p>
      </div>

      <section className="rounded-3xl border border-zinc-200 bg-white p-8 sm:p-12">
        <div className="mx-auto max-w-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Icon size={30} />
          </div>

          <span className="mt-6 inline-flex rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
            Under development
          </span>

          <h2 className="mt-4 text-xl font-semibold text-zinc-950">
            We&apos;re building this experience.
          </h2>

          <p className="mt-2 text-sm leading-6 text-zinc-500">
            This section will become part of BNPay&apos;s everyday financial
            experience. No real transactions can be performed here yet.
          </p>

          <div className="mt-8 space-y-3 text-left">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                <span className="text-sm text-zinc-600">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
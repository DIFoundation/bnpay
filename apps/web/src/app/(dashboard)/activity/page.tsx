import { ActivityList } from "@/components/activity/activity-list";

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-zinc-500">Payments</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Activity
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Review payments you have sent from this device and their onchain
          confirmation status.
        </p>
      </section>

      <ActivityList />
    </div>
  );
}

import { Suspense } from "react";
import { PaymentRequestReview } from "@/components/payments/payment-request-review";
import { QrScanner } from "@/components/payments/qr-scanner";

interface PayPageProps {
  searchParams: Promise<{
    request?: string;
  }>;
}

async function PaymentRequestContent({ searchParams }: PayPageProps) {
  const params = await searchParams;

  if (!params.request) {
    return <QrScanner />;
  }

  return <PaymentRequestReview encodedRequest={params.request} />;
}

export default function PayPage({ searchParams }: PayPageProps) {
  return (
    <main className="min-h-screen bg-[#FAFAF8] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <a
          href="/dashboard"
          className="text-sm font-semibold text-zinc-700 hover:text-zinc-950"
        >
          BNPay
        </a>

        <section className="mb-7 mt-8">
          <p className="text-sm text-zinc-500">Incoming payment</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Pay a request
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Review the request carefully before authorizing a confidential
            transfer.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-500">
              Loading payment request...
            </div>
          }
        >
          <PaymentRequestContent searchParams={searchParams} />
        </Suspense>

        <p className="mt-8 text-center text-xs text-zinc-400">
          BNPay testnet development preview. Testnet assets have no guaranteed
          monetary value.
        </p>
      </div>
    </main>
  );
}

import AnomaSdkStatus from "@/components/dev/anoma-sdk-status";

export const metadata = {
  title: "Anoma Integration Diagnostics | BNPay",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AnomaDiagnosticsPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Anoma Integration Diagnostics</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Local SDK and WASM initialization test.
        </p>
      </div>

      <AnomaSdkStatus />
    </main>
  );
}
"use client";

import { useState } from "react";
import { initSdk } from "@anomaorg/anoma-app-sdk";

export default function AnomaSdkStatus() {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function checkSdk() {
    setStatus("loading");
    setErrorMessage(null);

    try {
      await initSdk();
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <section className="flex flex-col items-center gap-3">
      <button
        className="rounded-full bg-zinc-900 px-5 py-3 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-black"
        disabled={status === "loading"}
        onClick={checkSdk}
        type="button"
      >
        {status === "loading" ? "Checking Anoma SDK..." : "Check Anoma SDK"}
      </button>
      <p aria-live="polite" role="status">
        {status === "ready" && "Anoma SDK WASM initialized successfully."}
        {status === "error" && `Anoma SDK initialization failed: ${errorMessage}`}
        {status === "idle" && "The Anoma SDK has not been checked yet."}
      </p>
      <p className="max-w-md text-sm text-zinc-500">
        This checks the local SDK and WASM bindings, not Anoma service or chain connectivity.
      </p>
    </section>
  );
}

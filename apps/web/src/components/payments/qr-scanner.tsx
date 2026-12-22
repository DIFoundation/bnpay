"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CameraOff } from "lucide-react";

interface BarcodeDetectorResult {
  rawValue: string;
}

interface BarcodeDetectorInstance {
  detect(source: CanvasImageSource): Promise<BarcodeDetectorResult[]>;
}

type BarcodeDetectorConstructor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorInstance;

function getBarcodeDetector(): BarcodeDetectorConstructor | null {
  if (typeof window === "undefined") return null;
  const ctor = (
    window as unknown as {
      BarcodeDetector?: BarcodeDetectorConstructor;
    }
  ).BarcodeDetector;
  return ctor ?? null;
}

export function QrScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<BarcodeDetectorInstance | null>(null);
  const handledRef = useRef(false);

  const [state, setState] = useState<
    "idle" | "starting" | "scanning" | "unsupported" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function startScanning() {
    setErrorMessage("");
    handledRef.current = false;

    const Detector = getBarcodeDetector();
    if (!Detector) {
      setState("unsupported");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setState("error");
      setErrorMessage("Camera access is not available in this browser.");
      return;
    }

    setState("starting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        setState("error");
        setErrorMessage("Camera preview is unavailable.");
        return;
      }

      video.srcObject = stream;
      await video.play();

      detectorRef.current = new Detector({ formats: ["qr_code"] });
      setState("scanning");

      const tick = async () => {
        if (handledRef.current) return;

        try {
          const codes = await detectorRef.current?.detect(video);
          const value = codes?.[0]?.rawValue;

          if (value) {
            handledRef.current = true;
            stopCamera();

            if (value.startsWith("/pay?request=") || value.includes("request=")) {
              const param = value.includes("request=")
                ? value.slice(value.indexOf("request=") + 8).split(/[&#]/)[0]
                : value;
              router.push(`/pay?request=${encodeURIComponent(param)}`);
            } else {
              router.push(`/pay?request=${encodeURIComponent(value)}`);
            }
            return;
          }
        } catch {
          // Detection can fail on blurry frames; keep scanning.
        }

        if (!handledRef.current) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    } catch {
      setState("error");
      setErrorMessage(
        "Camera access was denied or is unavailable. Check browser permissions.",
      );
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setState("idle");
  }

  const scanning = state === "starting" || state === "scanning";

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <Camera size={18} className="text-zinc-500" />
        <h2 className="text-sm font-semibold text-zinc-950">
          Scan a payment request QR
        </h2>
      </div>

      {state === "unsupported" ? (
        <p className="mt-3 text-sm text-zinc-500">
          QR scanning is not supported by this browser. Open the payment
          request link on a supported device, or paste the request below.
        </p>
      ) : state === "error" ? (
        <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
      ) : null}

      {(scanning || state === "idle") && (
        <>
          <div className="relative mt-4 overflow-hidden rounded-xl bg-zinc-950">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`aspect-video w-full object-cover ${scanning ? "" : "hidden"}`}
            />
            {!scanning && (
              <div className="flex aspect-video items-center justify-center text-zinc-500">
                <CameraOff size={28} />
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            {scanning ? (
              <button
                type="button"
                onClick={stopCamera}
                className="flex-1 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                Stop camera
              </button>
            ) : (
              <button
                type="button"
                onClick={startScanning}
                className="flex-1 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Start camera
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

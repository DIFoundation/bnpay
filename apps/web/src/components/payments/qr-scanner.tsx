"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CameraOff } from "lucide-react";
import QrCodeScanner from "qr-scanner";

const CAMERA_TIMEOUT_MS = 20_000;

function extractRequestParam(value: string): string {
  const urlMatch = value.match(/[?&]request=([^&#]+)/);
  if (urlMatch) return decodeURIComponent(urlMatch[1]);
  return value;
}

function cameraErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message === "camera-timeout") {
    return "The camera did not respond. Check that camera permission is allowed for this site and try again.";
  }
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Camera permission was denied. Allow camera access in your browser settings and try again.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No camera was found on this device.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The camera is in use by another app. Close it and try again.";
  }
  if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
    return "No camera matching the requested settings was found.";
  }
  return "Camera access failed. Check browser permissions and try again.";
}

export function QrScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scannerRef = useRef<QrCodeScanner | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handledRef = useRef(false);

  const [state, setState] = useState<
    "idle" | "starting" | "scanning" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      scannerRef.current?.destroy();
      scannerRef.current = null;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function handleDecoded(value: string) {
    if (handledRef.current) return;
    handledRef.current = true;
    stopCamera();
    router.push(
      `/pay?request=${encodeURIComponent(extractRequestParam(value))}`,
    );
  }

  async function acquireCamera(): Promise<MediaStream> {
    const constraints: MediaStreamConstraints[] = [
      { video: { facingMode: "environment" }, audio: false },
      { video: true, audio: false },
    ];

    let lastError: unknown = null;
    for (const c of constraints) {
      try {
        return await Promise.race([
          navigator.mediaDevices.getUserMedia(c),
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error("camera-timeout")),
              CAMERA_TIMEOUT_MS,
            ),
          ),
        ]);
      } catch (err) {
        lastError = err;
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          throw err;
        }
      }
    }
    throw lastError ?? new Error("camera-timeout");
  }

  async function startScanning() {
    setErrorMessage("");
    handledRef.current = false;

    if (!window.isSecureContext) {
      setState("error");
      setErrorMessage(
        "Camera access requires a secure connection. Open this page over HTTPS or on localhost.",
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setState("error");
      setErrorMessage(
        "Camera access is not supported by this browser. Try Chrome, Edge, or Safari.",
      );
      return;
    }

    const video = videoRef.current;
    if (!video) {
      setState("error");
      setErrorMessage("Camera preview is unavailable.");
      return;
    }

    setState("starting");

    try {
      const stream = await acquireCamera();
      streamRef.current = stream;
      video.srcObject = stream;

      scannerRef.current?.destroy();

      const scanner = new QrCodeScanner(
        video,
        (result) => handleDecoded(result.data),
        {
          preferredCamera: "environment",
          highlightScanRegion: true,
          returnDetailedScanResult: true,
          // Decode failures on blurry frames are expected; ignore them.
          onDecodeError: () => {},
        },
      );
      scannerRef.current = scanner;

      // srcObject is already set, so start() skips its own getUserMedia
      // (which swallows errors and can hang on unanswered permission prompts).
      await scanner.start();
      if (!handledRef.current) setState("scanning");
    } catch (err) {
      stopCamera();
      setState("error");
      setErrorMessage(cameraErrorMessage(err));
    }
  }

  function stopCamera() {
    scannerRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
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

      {state === "error" && (
        <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
      )}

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
            {state === "error" ? "Try again" : "Start camera"}
          </button>
        )}
      </div>
    </section>
  );
}

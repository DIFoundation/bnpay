"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAccount } from "wagmi";
import { Check, Copy, Share2, Wallet } from "lucide-react";

const PUBLIC_USDC = "0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC";
const CONFIDENTIAL_USDC = "0xbD875FBC6048461f703691793049Da082CeF9e78";

export function ReceiveDetails() {
  const { address, isConnected, chainId } = useAccount();
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState("");

  async function copyAddress() {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareError("Could not access your clipboard. Copy the address manually.");
    }
  }

  async function shareAddress() {
    if (!address) return;

    setShareError("");

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My BNPay wallet address",
          text: `Send assets to my BNPay wallet on BNB Smart Chain Testnet: ${address}`,
        });
      } else {
        await copyAddress();
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setShareError("Sharing is unavailable. You can copy the address instead.");
      }
    }
  }

  if (!isConnected || !address) {
    return (
      <section className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Wallet size={22} />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-zinc-950">
          Connect your wallet to receive payments
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Your receiving address and QR code will appear here after you connect
          your wallet.
        </p>
        <a
          href="/wallet"
          className="mt-5 inline-flex rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Connect wallet
        </a>
      </section>
    );
  }

  const shortAddress = `${address.slice(0, 8)}...${address.slice(-6)}`;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-2xl border border-zinc-100 bg-white p-4">
            <QRCodeSVG
              value={address}
              size={220}
              level="M"
              marginSize={2}
              bgColor="#FFFFFF"
              fgColor="#18181B"
              title="BNPay receiving wallet address"
            />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-zinc-950">
            Your receiving QR code
          </h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-zinc-500">
            Share this QR code so someone can scan and copy your wallet address.
            Always confirm the network and token before sending.
          </p>
        </div>

        <div className="mt-6 rounded-xl bg-zinc-50 p-4">
          <p className="text-xs font-medium text-zinc-500">Your wallet address</p>
          <p className="mt-2 break-all font-mono text-sm text-zinc-900">
            {address}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyAddress}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy address"}
            </button>

            <button
              type="button"
              onClick={shareAddress}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              <Share2 size={16} />
              Share
            </button>
          </div>

          {shareError && (
            <p role="alert" className="mt-3 text-xs text-red-600">
              {shareError}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <span>BNB Smart Chain Testnet</span>
          <span>Chain ID: {chainId}</span>
          <span>{shortAddress}</span>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">
            Supported receiving assets
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Both assets are received by the same wallet address, but use
            different token contracts and privacy properties.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-zinc-950">USDCMock</p>
              <p className="mt-1 text-sm text-zinc-500">
                Public test stablecoin · 6 decimals
              </p>
            </div>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
              Public
            </span>
          </div>
          <p className="mt-3 break-all font-mono text-xs text-zinc-500">
            {PUBLIC_USDC}
          </p>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            The token transfer and amount are publicly visible on the
            blockchain.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-zinc-950">cUSDCMock</p>
              <p className="mt-1 text-sm text-zinc-500">
                Confidential test stablecoin · 6 decimals
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
              Confidential
            </span>
          </div>
          <p className="mt-3 break-all font-mono text-xs text-zinc-500">
            {CONFIDENTIAL_USDC}
          </p>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            The confidential token uses Zama FHEVM to protect transfer
            amounts. Wallet addresses and transaction metadata are not
            automatically hidden.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
        <h3 className="font-semibold text-zinc-900">Before someone sends</h3>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-600">
          <li>• They must select BNB Smart Chain Testnet (chain ID 97).</li>
          <li>• They must select the correct token contract.</li>
          <li>• For confidential payments, they must send cUSDCMock, not USDCMock.</li>
          <li>• Never share your seed phrase or private key to receive funds.</li>
        </ul>
      </section>
    </div>
  );
}

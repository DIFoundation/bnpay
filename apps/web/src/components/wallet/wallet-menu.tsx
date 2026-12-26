"use client";

import { useEffect, useRef, useState } from "react";
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { bscTestnet } from "wagmi/chains";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  LoaderCircle,
  LogOut,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletMenu() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const isCorrectNetwork = chainId === bscTestnet.id;

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function copyAddress() {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  if (!isConnected || !address) {
    return (
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
        >
          <Wallet size={16} />
          Connect
          <ChevronDown size={14} />
        </button>

        {open && (
          <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl">
            <p className="px-3 py-2 text-xs font-medium text-zinc-500">
              Connect wallet
            </p>
            {connectors.map((connector) => (
              <button
                key={connector.uid}
                type="button"
                disabled={isPending}
                onClick={() => {
                  connect({ connector });
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
              >
                {connector.name}
                {isPending ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <ExternalLink size={14} className="text-zinc-400" />
                )}
              </button>
            ))}
            {connectors.length === 0 && (
              <p className="px-3 py-2 text-xs text-amber-700">
                No wallet detected. Install an EVM wallet extension.
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
          isCorrectNetwork
            ? "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50"
            : "border-amber-300 bg-amber-50 text-amber-800"
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            isCorrectNetwork ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
        {shortenAddress(address)}
        <ChevronDown size={14} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl">
          <div className="px-3 py-2">
            <p className="text-xs font-medium text-zinc-500">Connected wallet</p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-zinc-900">
              {address}
            </p>
            <button
              type="button"
              onClick={copyAddress}
              className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              {copied ? (
                <Check size={13} className="text-emerald-600" />
              ) : (
                <Copy size={13} />
              )}
              {copied ? "Copied" : "Copy address"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/wallet")}
              className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              <Wallet size={13} />
              View Balance
            </button>
          </div>

          <div className="my-1 border-t border-zinc-100" />

          {!isCorrectNetwork && (
            <button
              type="button"
              disabled={isSwitching}
              onClick={() => switchChain({ chainId: bscTestnet.id })}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-3 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
            >
              {isSwitching && <LoaderCircle size={15} className="animate-spin" />}
              Switch to BNB Testnet
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              disconnect();
              setOpen(false);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={15} />
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

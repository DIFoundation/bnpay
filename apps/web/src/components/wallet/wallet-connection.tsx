"use client";

import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  LoaderCircle,
  LogOut,
  ShieldCheck,
  Wallet,
  Wifi,
} from "lucide-react";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletConnection() {
  const { address, chainId, isConnected, isConnecting } = useAccount();

  const {
    connectors,
    connect,
    isPending,
    error: connectError,
  } = useConnect();

  const {
    disconnect,
  } = useDisconnect();

  const {
    switchChain,
    isPending: isSwitching,
    error: switchError,
  } = useSwitchChain();

  const isCorrectNetwork = chainId === bscTestnet.id;
  const error = connectError ?? switchError;

  async function copyAddress() {
    if (address && navigator.clipboard) {
      await navigator.clipboard.writeText(address);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Wallet size={23} />
              </span>
              <div>
                <h2 className="font-semibold text-zinc-950">
                  External wallet
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Connect an existing EVM wallet
                </p>
              </div>
            </div>
          </div>

          <span className="rounded-full bg-zinc-100 px-3 py-1 text-[10px] font-semibold text-zinc-600">
            BNB TESTNET
          </span>
        </div>

        {isConnected && address ? (
          <div className="mt-8 space-y-5">
            <div className="rounded-2xl bg-zinc-50 p-5">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <CheckCircle2 size={15} className="text-emerald-600" />
                Wallet connected
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-lg font-semibold text-zinc-950">
                  {shortenAddress(address)}
                </p>

                <button
                  type="button"
                  onClick={copyAddress}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                >
                  <Copy size={14} />
                  Copy address
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs">
                <Wifi
                  size={14}
                  className={
                    isCorrectNetwork
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }
                />
                <span className="text-zinc-600">
                  {isCorrectNetwork
                    ? "Connected to BNB Smart Chain Testnet"
                    : `Connected to chain ${chainId ?? "unknown"}`}
                </span>
              </div>
            </div>

            {!isCorrectNetwork && (
              <button
                type="button"
                disabled={isSwitching}
                onClick={() => switchChain({ chainId: bscTestnet.id })}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0B90B] px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSwitching && (
                  <LoaderCircle size={17} className="animate-spin" />
                )}
                Switch to BNB Testnet
              </button>
            )}

            <button
              type="button"
              onClick={() => disconnect()}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-5 py-3 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
            >
              <LogOut size={16} />
              Disconnect wallet
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <p className="text-sm leading-6 text-zinc-500">
              Connect your existing wallet to access your onchain account.
              BNPay will not request transaction authorization just to
              establish a connection.
            </p>

            <div className="mt-6 space-y-3">
              {connectors.map((connector) => (
                <button
                  key={connector.uid}
                  type="button"
                  disabled={isPending || isConnecting}
                  onClick={() => connect({ connector })}
                  className="flex w-full items-center justify-between rounded-xl border border-zinc-200 px-4 py-4 text-sm font-semibold text-zinc-800 transition hover:border-amber-400 hover:bg-amber-50/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex items-center gap-3">
                    <Wallet size={19} className="text-amber-700" />
                    {connector.name}
                  </span>

                  {isPending || isConnecting ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin text-zinc-400"
                    />
                  ) : (
                    <ExternalLink size={17} className="text-zinc-400" />
                  )}
                </button>
              ))}
            </div>

            {connectors.length === 0 && (
              <p className="mt-4 text-sm text-amber-700">
                No compatible injected wallet was detected. Install or enable
                an EVM wallet extension and refresh this page.
              </p>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error.message}
          </div>
        )}
      </div>

      <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-emerald-700" />
        <div>
          <p className="text-sm font-semibold text-zinc-900">
            Your wallet, your authorization
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-600">
            Connecting does not grant BNPay permission to transfer funds.
            Transactions and signatures will require separate approval.
          </p>
        </div>
      </div>
    </section>
  );
}
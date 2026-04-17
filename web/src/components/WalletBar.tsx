"use client";

import { useState } from "react";
import { base } from "wagmi/chains";
import {
  useAccount,
  useChainId,
  useConnect,
  useConnectors,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

function shorten(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function WalletBar() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const connectors = useConnectors();
  const { connectAsync, isPending: isConnecting, error: connectError } =
    useConnect();
  const [open, setOpen] = useState(false);

  const wrongNetwork = isConnected && chainId !== base.id;

  return (
    <div
      className="relative z-50 w-full max-w-md px-3"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      {wrongNetwork && (
        <div
          className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs text-amber-100"
          role="alert"
        >
          <span>Wrong network — switch to Base.</span>
          <button
            type="button"
            disabled={isSwitching}
            onClick={() => switchChain?.({ chainId: base.id })}
            className="shrink-0 rounded border border-amber-300/60 px-2 py-1 font-medium text-amber-50 hover:bg-amber-500/20 disabled:opacity-50"
          >
            {isSwitching ? "…" : "Switch"}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--neon-cyan)]/35 bg-[#0d121f]/90 px-3 py-2 shadow-[0_0_20px_rgba(0,245,255,0.12)] backdrop-blur-sm">
        {!isConnected ? (
          <>
            <span className="text-xs text-[var(--muted)]">Wallet</span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg bg-gradient-to-r from-[var(--neon-magenta)]/90 to-[var(--neon-cyan)]/80 px-4 py-2 text-sm font-semibold text-[#0a0e17] shadow-[0_0_18px_rgba(255,0,170,0.35)]"
            >
              Connect wallet
            </button>
          </>
        ) : (
          <>
            <span className="font-mono text-xs text-[var(--neon-lime)]">
              {address ? shorten(address) : ""}
            </span>
            <button
              type="button"
              onClick={() => disconnect()}
              className="text-xs text-[var(--muted)] underline-offset-2 hover:text-white hover:underline"
            >
              Disconnect
            </button>
          </>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--neon-cyan)]/30 bg-[#0a0e17] p-4 shadow-[0_0_40px_rgba(0,245,255,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-3 text-center text-sm font-semibold text-white">
              Choose a wallet
            </p>
            <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
              {connectors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={isConnecting}
                  onClick={() => {
                    void (async () => {
                      try {
                        await connectAsync({ connector: c, chainId: base.id });
                        setOpen(false);
                      } catch {
                        /* dismissed */
                      }
                    })();
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white hover:border-[var(--neon-cyan)]/50 hover:bg-white/10 disabled:opacity-40"
                >
                  {c.name}
                </button>
              ))}
            </div>
            {connectError && (
              <p className="mt-2 text-center text-xs text-red-400">
                {connectError.message}
              </p>
            )}
            <button
              type="button"
              className="mt-3 w-full py-2 text-xs text-[var(--muted)]"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

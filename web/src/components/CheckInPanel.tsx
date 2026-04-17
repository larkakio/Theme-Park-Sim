"use client";

import { useCallback, useMemo } from "react";
import { base } from "wagmi/chains";
import {
  useAccount,
  useChainId,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from "wagmi";
import { checkInAbi } from "@/lib/contracts/checkInAbi";
import { buildCheckInDataSuffix } from "@/lib/builder/dataSuffix";

const contractAddress = process.env
  .NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS as `0x${string}` | undefined;

export function CheckInPanel() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();
  const { writeContractAsync, isPending: isWriting, error: writeError } =
    useWriteContract();

  const dataSuffix = useMemo(() => buildCheckInDataSuffix(), []);

  const { data: lastDay } = useReadContract({
    address: contractAddress,
    abi: checkInAbi,
    functionName: "lastCheckInDay",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(contractAddress && address) },
  });

  const { data: onchainDay } = useReadContract({
    address: contractAddress,
    abi: checkInAbi,
    functionName: "currentDay",
    query: { enabled: Boolean(contractAddress) },
  });

  const alreadyToday =
    lastDay !== undefined &&
    onchainDay !== undefined &&
    lastDay === onchainDay;

  const canSubmit =
    Boolean(contractAddress) &&
    isConnected &&
    chainId === base.id &&
    !alreadyToday;

  const busy = isSwitching || isWriting;

  const onCheckIn = useCallback(async () => {
    if (!contractAddress || !address) return;
    const baseId = base.id;
    if (chainId !== baseId) {
      await switchChainAsync({ chainId: baseId });
    }
    await writeContractAsync({
      address: contractAddress,
      abi: checkInAbi,
      functionName: "checkIn",
      chainId: baseId,
      value: 0n,
      ...(dataSuffix ? { dataSuffix } : {}),
    });
  }, [address, chainId, dataSuffix, switchChainAsync, writeContractAsync]);

  if (!contractAddress) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-center text-xs text-[var(--muted)]">
        Daily check-in is unavailable — set{" "}
        <span className="font-mono">NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS</span>{" "}
        after deploy.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--neon-lime)]/25 bg-black/35 px-3 py-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-lime)]">
          Base check-in
        </span>
        {alreadyToday && (
          <span className="text-[10px] text-[var(--muted)]">Checked in today</span>
        )}
      </div>
      <button
        type="button"
        disabled={!isConnected || !canSubmit || busy}
        onClick={() => void onCheckIn()}
        className="w-full rounded-lg border border-[var(--neon-lime)]/40 bg-[var(--neon-lime)]/10 py-2.5 text-sm font-semibold text-[var(--neon-lime)] shadow-[0_0_16px_rgba(184,255,0,0.15)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy
          ? "Confirm in wallet…"
          : alreadyToday
            ? "Come back tomorrow"
            : "Check in on-chain (gas only)"}
      </button>
      {writeError && (
        <p className="mt-2 text-center text-xs text-red-400">
          {writeError.message}
        </p>
      )}
    </div>
  );
}

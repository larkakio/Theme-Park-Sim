"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckInPanel } from "@/components/CheckInPanel";
import { WalletBar } from "@/components/WalletBar";
import { getLevel, LEVELS } from "./levels";
import {
  isLevelUnlocked,
  loadProgress,
  saveLevelComplete,
} from "./progress";
import { ParkField } from "./ParkField";
import {
  checkWin,
  computeHappiness,
  incomePerTick,
  tickIntervalMs,
} from "./simulation";
import { RIDE_STATS, type PlacedRide, type RideKind } from "./types";

type View = "levels" | "game" | "unlock";

type UnlockPayload = { completedId: number; nextId: number };

function newRideId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `r-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function ThemeParkGame() {
  const [view, setView] = useState<View>("levels");
  const [unlock, setUnlock] = useState<UnlockPayload | null>(null);
  const [levelId, setLevelId] = useState(1);
  const [progressTick, setProgressTick] = useState(0);

  const cfg = useMemo(() => getLevel(levelId), [levelId]);

  const [rides, setRides] = useState<PlacedRide[]>([]);
  const [coins, setCoins] = useState(0);
  const [selectedKind, setSelectedKind] = useState<RideKind | null>("neon_stall");
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (!cfg) return;
    setRides([]);
    setCoins(cfg.startingCoins);
    setWon(false);
    setSelectedKind(cfg.rideKinds[0] ?? "neon_stall");
  }, [cfg]);

  const happiness = useMemo(() => computeHappiness(rides), [rides]);

  useEffect(() => {
    if (!cfg || won) return;
    const t = window.setInterval(() => {
      setCoins((c) => c + incomePerTick(rides));
    }, tickIntervalMs());
    return () => window.clearInterval(t);
  }, [cfg, rides, won]);

  useEffect(() => {
    if (!cfg || won) return;
    if (
      !checkWin(
        rides,
        coins,
        happiness,
        cfg.minRides,
        cfg.minCoins,
        cfg.minHappiness,
      )
    ) {
      return;
    }
    setWon(true);
    saveLevelComplete(cfg.id);
    setProgressTick((x) => x + 1);
    const next = LEVELS.find((l) => l.id === cfg.id + 1);
    if (next) {
      setUnlock({ completedId: cfg.id, nextId: next.id });
      setView("unlock");
    }
  }, [cfg, rides, coins, happiness, won]);

  const tryPlace = useCallback(
    (row: number, col: number) => {
      if (!cfg || won || !selectedKind) return;
      if (!cfg.rideKinds.includes(selectedKind)) return;
      if (rides.some((r) => r.row === row && r.col === col)) return;
      const cost = RIDE_STATS[selectedKind].cost;
      if (coins < cost) return;
      setCoins((c) => c - cost);
      setRides((prev) => [
        ...prev,
        { id: newRideId(), row, col, kind: selectedKind },
      ]);
    },
    [cfg, coins, rides, selectedKind, won],
  );

  const unlocked = useCallback(
    (id: number) => {
      void progressTick;
      return isLevelUnlocked(id);
    },
    [progressTick],
  );

  if (view === "unlock" && unlock) {
    return (
      <div className="flex min-h-dvh flex-col items-center px-4 pb-10 pt-4">
        <WalletBar />
        <div className="cyber-panel mt-8 w-full max-w-md p-6 text-center">
          <p className="font-[family-name:var(--font-orbitron)] text-2xl font-bold text-[var(--neon-cyan)]">
            Sector cleared
          </p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Level {unlock.completedId} complete. Level {unlock.nextId} online.
          </p>
          <button
            type="button"
            className="neon-button mt-6 w-full py-3 text-[#0a0e17]"
            onClick={() => {
              setView("levels");
              setUnlock(null);
            }}
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (view === "levels") {
    const p = loadProgress();
    return (
      <div className="flex min-h-dvh flex-col items-center px-4 pb-10 pt-4">
        <WalletBar />
        <header className="cyber-panel mt-4 w-full max-w-md p-5 text-center">
          <p className="font-[family-name:var(--font-orbitron)] text-3xl font-bold tracking-tight text-transparent [background:linear-gradient(90deg,var(--neon-magenta),var(--neon-cyan))] bg-clip-text">
            Theme Park Sim
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Neon Grid Park · swipe the field · build the future
          </p>
        </header>
        <div className="mt-6 w-full max-w-md space-y-3">
          {LEVELS.map((l) => {
            const ok = unlocked(l.id);
            return (
              <button
                key={l.id}
                type="button"
                disabled={!ok}
                onClick={() => {
                  setLevelId(l.id);
                  setView("game");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-[var(--neon-cyan)]/30 bg-[#0c1224]/90 px-4 py-4 text-left transition enabled:hover:border-[var(--neon-magenta)]/50 enabled:hover:shadow-[0_0_24px_rgba(255,0,170,0.2)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <div>
                  <p className="font-[family-name:var(--font-orbitron)] text-lg text-white">
                    Level {l.id}: {l.name}
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">
                    {ok
                      ? p.completedLevelIds.includes(l.id)
                        ? "Completed"
                        : "Ready"
                      : "Locked — finish previous level"}
                  </p>
                </div>
                <span className="text-2xl text-[var(--neon-lime)]">→</span>
              </button>
            );
          })}
        </div>
        <div className="cyber-panel mt-8 w-full max-w-md p-4">
          <CheckInPanel />
        </div>
      </div>
    );
  }

  if (!cfg) return null;

  return (
    <div className="flex min-h-dvh flex-col items-center px-3 pb-10 pt-2">
      <WalletBar />
      <div className="mt-2 flex w-full max-w-md items-center justify-between gap-2 px-1">
        <button
          type="button"
          className="text-xs text-[var(--muted)] hover:text-white"
          onClick={() => setView("levels")}
        >
          ← Levels
        </button>
        <span className="font-[family-name:var(--font-orbitron)] text-sm text-[var(--neon-cyan)]">
          {cfg.name}
        </span>
        <span className="w-12" />
      </div>

      <div className="cyber-panel mt-3 w-full max-w-md space-y-3 p-4">
        <div className="flex justify-between gap-2 text-sm">
          <div>
            <span className="text-[var(--muted)]">Credits </span>
            <span className="font-mono text-[var(--neon-lime)]">
              {Math.floor(coins)}
            </span>
          </div>
          <div>
            <span className="text-[var(--muted)]">Joy </span>
            <span className="font-mono text-[var(--neon-magenta)]">
              {happiness}%
            </span>
          </div>
          <div>
            <span className="text-[var(--muted)]">Rides </span>
            <span className="font-mono text-white">{rides.length}</span>
          </div>
        </div>
        <p className="text-[11px] leading-snug text-[var(--muted)]">
          Goal: {cfg.minRides}+ rides, {cfg.minCoins}+ credits, {cfg.minHappiness}
          %+ joy. Income ticks every {(tickIntervalMs() / 1000).toFixed(1)}s.
        </p>
      </div>

      <div className="mt-3 w-full max-w-md">
        <ParkField
          rows={cfg.gridRows}
          cols={cfg.gridCols}
          rides={rides}
          selectedKind={won ? null : selectedKind}
          onPlace={tryPlace}
        />
      </div>

      <div className="cyber-panel mt-4 w-full max-w-md p-4">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          Build palette
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {cfg.rideKinds.map((k) => {
            const s = RIDE_STATS[k];
            const active = selectedKind === k;
            return (
              <button
                key={k}
                type="button"
                disabled={won}
                onClick={() => setSelectedKind(k)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active
                    ? "border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/15 shadow-[0_0_16px_rgba(255,0,170,0.25)]"
                    : "border-white/10 bg-white/5 hover:border-[var(--neon-cyan)]/40"
                }`}
              >
                <div className="font-semibold text-white">{s.label}</div>
                <div className="text-[10px] text-[var(--muted)]">
                  −{s.cost} · +{s.incomePerTick}/tick · +{s.happiness} joy
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {won && (
        <div className="cyber-panel mt-4 w-full max-w-md p-5 text-center">
          <p className="font-[family-name:var(--font-orbitron)] text-xl text-[var(--neon-lime)]">
            Objective complete
          </p>
          <button
            type="button"
            className="neon-button mt-4 w-full py-3 text-[#0a0e17]"
            onClick={() => {
              setView("levels");
              setWon(false);
            }}
          >
            Back to levels
          </button>
        </div>
      )}

      <div className="cyber-panel mt-6 w-full max-w-md p-4">
        <CheckInPanel />
      </div>
    </div>
  );
}

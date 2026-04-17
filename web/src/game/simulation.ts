import { RIDE_STATS, type PlacedRide } from "./types";

const TICK_MS = 900;

export function computeHappiness(rides: PlacedRide[]): number {
  if (rides.length === 0) return 0;
  let base = 0;
  const kinds = new Set(rides.map((r) => r.kind));
  for (const r of rides) {
    base += RIDE_STATS[r.kind].happiness;
  }
  const varietyBonus = kinds.size * 16;
  const crowding = Math.max(0, rides.length - 4) * 4;
  return Math.min(100, Math.floor(base + varietyBonus - crowding));
}

export function incomePerTick(rides: PlacedRide[]): number {
  return rides.reduce((s, r) => s + RIDE_STATS[r.kind].incomePerTick, 0);
}

export function tickIntervalMs(): number {
  return TICK_MS;
}

export function checkWin(
  rides: PlacedRide[],
  coins: number,
  happiness: number,
  minRides: number,
  minCoins: number,
  minHappiness: number,
): boolean {
  return (
    rides.length >= minRides &&
    coins >= minCoins &&
    happiness >= minHappiness
  );
}

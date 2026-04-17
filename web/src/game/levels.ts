import type { LevelConfig } from "./types";

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Neon Gateway",
    gridRows: 12,
    gridCols: 12,
    startingCoins: 220,
    minRides: 3,
    minCoins: 130,
    minHappiness: 52,
    rideKinds: ["neon_stall", "holo_wheel", "pulse_coaster"],
  },
  {
    id: 2,
    name: "Skyline Circuit",
    gridRows: 16,
    gridCols: 16,
    startingCoins: 280,
    minRides: 5,
    minCoins: 320,
    minHappiness: 65,
    rideKinds: ["neon_stall", "holo_wheel", "pulse_coaster"],
  },
];

export function getLevel(id: number): LevelConfig | undefined {
  return LEVELS.find((l) => l.id === id);
}

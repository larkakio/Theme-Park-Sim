export type RideKind = "pulse_coaster" | "holo_wheel" | "neon_stall";

export type PlacedRide = {
  id: string;
  row: number;
  col: number;
  kind: RideKind;
};

export type LevelConfig = {
  id: number;
  name: string;
  gridRows: number;
  gridCols: number;
  startingCoins: number;
  minRides: number;
  minCoins: number;
  minHappiness: number;
  /** rides available this level */
  rideKinds: RideKind[];
};

export const RIDE_STATS: Record<
  RideKind,
  { label: string; cost: number; incomePerTick: number; happiness: number }
> = {
  pulse_coaster: {
    label: "Pulse Coaster",
    cost: 55,
    incomePerTick: 6,
    happiness: 4,
  },
  holo_wheel: {
    label: "Holo Wheel",
    cost: 42,
    incomePerTick: 4,
    happiness: 7,
  },
  neon_stall: {
    label: "Neon Stall",
    cost: 28,
    incomePerTick: 2,
    happiness: 3,
  },
};

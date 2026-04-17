const STORAGE_KEY = "tps-progress-v1";

export type GameProgress = {
  version: 1;
  completedLevelIds: number[];
};

export function loadProgress(): GameProgress {
  if (typeof window === "undefined") {
    return { version: 1, completedLevelIds: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, completedLevelIds: [] };
    const parsed = JSON.parse(raw) as GameProgress;
    if (parsed.version !== 1 || !Array.isArray(parsed.completedLevelIds)) {
      return { version: 1, completedLevelIds: [] };
    }
    return parsed;
  } catch {
    return { version: 1, completedLevelIds: [] };
  }
}

export function saveLevelComplete(levelId: number): void {
  const p = loadProgress();
  if (!p.completedLevelIds.includes(levelId)) {
    p.completedLevelIds.push(levelId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }
}

export function isLevelUnlocked(levelId: number): boolean {
  if (levelId <= 1) return true;
  const p = loadProgress();
  return p.completedLevelIds.includes(levelId - 1);
}

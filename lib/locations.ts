import raw from "@/data/locations.json";
import type { Location } from "./types";

export const LOCATIONS: Location[] = raw as Location[];

/** Fisher–Yates pick of `n` distinct locations. */
export function pickLocations(n: number): Location[] {
  const pool = [...LOCATIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(n, pool.length));
}

export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_KM = 6371.0088;

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(s)));
}

export const MAX_ROUND_SCORE = 5000;

/**
 * GeoGuessr-style scoring: 5000 points at zero distance, decaying
 * exponentially. `scaleKm` is the map's size factor (world map ≈ 14916 km,
 * the maximum distance between two points on the map diagonal).
 */
export function scoreForDistance(distanceKm: number, scaleKm = 14916.862): number {
  if (distanceKm < 0.025) return MAX_ROUND_SCORE;
  const raw = MAX_ROUND_SCORE * Math.exp(-10 * (distanceKm / scaleKm));
  return Math.max(0, Math.round(raw));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km).toLocaleString("en-US")} km`;
}

export function clampLatLng(p: LatLng): LatLng {
  return {
    lat: Math.max(-90, Math.min(90, p.lat)),
    lng: ((((p.lng + 180) % 360) + 360) % 360) - 180,
  };
}

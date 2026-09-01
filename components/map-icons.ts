import L from "leaflet";

export function guessIcon(label: string, hue: string, tentative = false) {
  return L.divIcon({
    className: "",
    html: `<div class="pin-guess ${tentative ? "tentative" : ""}" style="background:${hue}">${label}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

export function answerIcon() {
  return L.divIcon({
    className: "",
    html: `<div class="pin-answer"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Keeps Leaflet from requesting tiles outside the world (x=-1, x=2^z). */
export const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-85.0511, -180],
  [85.0511, 180],
];

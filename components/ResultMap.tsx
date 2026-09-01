"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/geo";
import { guessIcon, answerIcon, TILE_URL, TILE_ATTRIBUTION, WORLD_BOUNDS } from "./map-icons";

export type ResultPair = { guess: LatLng; answer: LatLng; label: string; hue: string };

function FitAll({ pairs }: { pairs: ResultPair[] }) {
  const map = useMap();
  useEffect(() => {
    const pts = pairs.flatMap((p) => [
      [p.guess.lat, p.guess.lng] as [number, number],
      [p.answer.lat, p.answer.lng] as [number, number],
    ]);
    if (pts.length === 0) return;
    const bounds = L.latLngBounds(pts);
    map.fitBounds(bounds.pad(0.35), { maxZoom: 10, animate: true, duration: 0.9 });
  }, [map, pairs]);
  return null;
}

export default function ResultMap({ pairs, className = "" }: { pairs: ResultPair[]; className?: string }) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      minZoom={1}
      maxBounds={[[-85, -180], [85, 180]]}
      maxBoundsViscosity={1}
      zoomControl={false}
      className={className}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} noWrap bounds={WORLD_BOUNDS} />
      {pairs.map((p, i) => (
        <span key={i}>
          <Polyline
            positions={[
              [p.guess.lat, p.guess.lng],
              [p.answer.lat, p.answer.lng],
            ]}
            pathOptions={{ color: "#0a0818", weight: 3, dashArray: "6 8", opacity: 0.85 }}
          />
          <Marker position={[p.guess.lat, p.guess.lng]} icon={guessIcon(p.label, p.hue)} />
          <Marker position={[p.answer.lat, p.answer.lng]} icon={answerIcon()} />
        </span>
      ))}
      <FitAll pairs={pairs} />
    </MapContainer>
  );
}

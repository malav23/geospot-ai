"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/geo";
import { guessIcon, TILE_URL, TILE_ATTRIBUTION, WORLD_BOUNDS } from "./map-icons";

type Props = {
  pin: LatLng | null;
  onPick?: (p: LatLng) => void;
  interactive: boolean;
  tentative?: boolean;
  label: string;
  hue: string;
  children?: React.ReactNode;
};

function ClickToPin({ onPick }: { onPick?: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/** Corner guess map that grows on hover, GeoGuessr style. */
export default function GuessMap({ pin, onPick, interactive, tentative, label, hue, children }: Props) {
  const mapRef = useRef<LeafletMap | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => mapRef.current?.invalidateSize(), 320);
    return () => clearTimeout(t);
  }, [expanded]);

  // Follow the agent's pin as it lands.
  useEffect(() => {
    if (pin && !interactive) mapRef.current?.flyTo([pin.lat, pin.lng], Math.max(mapRef.current.getZoom(), 3), { duration: 0.8 });
  }, [pin, interactive]);

  return (
    <div
      className="absolute bottom-5 right-5 z-20 flex flex-col gap-2 transition-[width] duration-300 ease-out"
      style={{ width: expanded ? "min(640px, 60vw)" : "min(300px, 40vw)" }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div
        className="overflow-hidden rounded-xl ring-2 ring-white/70 shadow-2xl transition-[height] duration-300 ease-out"
        style={{ height: expanded ? "min(420px, 55vh)" : "200px" }}
      >
        <MapContainer
          ref={mapRef}
          center={[20, 0]}
          zoom={1}
          minZoom={1}
          maxZoom={18}
          worldCopyJump={false}
          maxBounds={[[-85, -180], [85, 180]]}
          maxBoundsViscosity={1}
          zoomControl={false}
          attributionControl={false}
          className="h-full w-full"
          style={{ cursor: interactive ? "crosshair" : "grab" }}
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} noWrap bounds={WORLD_BOUNDS} />
          {interactive && <ClickToPin onPick={onPick} />}
          {pin && <Marker position={[pin.lat, pin.lng]} icon={guessIcon(label, hue, tentative)} />}
        </MapContainer>
      </div>
      {children}
    </div>
  );
}

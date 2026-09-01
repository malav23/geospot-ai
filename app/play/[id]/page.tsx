import type { Metadata } from "next";
import { GameClient } from "@/components/GameClient";

export const metadata: Metadata = { title: "Playing · GeoSpot" };

export default async function PlayPage({ params }: PageProps<"/play/[id]">) {
  const { id } = await params;
  return <GameClient id={id} />;
}

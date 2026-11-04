"use client";

import L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import type { MapFocus } from "@/types/mapFocus";

type MapFlyToProps = {
  focus: MapFocus | null;
};

export function MapFlyTo({ focus }: MapFlyToProps) {
  const map = useMap();

  useEffect(() => {
    if (!focus) return;

    const motion = { duration: 1.35, easeLinearity: 0.25 };

    if (focus.bounds) {
      const bounds = L.latLngBounds(
        [focus.bounds.south, focus.bounds.west],
        [focus.bounds.north, focus.bounds.east],
      );
      map.flyToBounds(bounds, {
        ...motion,
        paddingTopLeft: [32, 168],
        paddingBottomRight: [32, 72],
        maxZoom: focus.maxZoom,
      });
      return;
    }

    map.flyTo([focus.lat, focus.lng], focus.zoom, motion);
  }, [focus, map]);

  return null;
}

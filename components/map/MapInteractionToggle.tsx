"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";

type MapInteractionToggleProps = {
  enabled: boolean;
};

export function MapInteractionToggle({ enabled }: MapInteractionToggleProps) {
  const map = useMap();

  useEffect(() => {
    const handlers = [
      map.dragging,
      map.touchZoom,
      map.doubleClickZoom,
      map.scrollWheelZoom,
      map.boxZoom,
      map.keyboard,
    ] as const;

    for (const handler of handlers) {
      if (enabled) handler.enable();
      else handler.disable();
    }
  }, [enabled, map]);

  return null;
}

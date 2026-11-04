"use client";

import "@maplibre/maplibre-gl-leaflet";
import type { Layer } from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { MAP_ATTRIBUTION, MAP_STYLE_URL } from "@/lib/map/config";
import { hidePoliticalLayers } from "@/lib/map/hidePoliticalLayers";

/**
 * Vector base map (borderless political layers) via MapLibre inside Leaflet.
 * Leaflet handles markers, popups, and touch; MapLibre renders the open tile style.
 */
export function MapLibreBaseLayer() {
  const map = useMap();

  useEffect(() => {
    let destroyed = false;
    let layer: (Layer & { getMaplibreMap(): import("maplibre-gl").Map }) | undefined;

    void import("leaflet").then((leaflet) => {
      if (destroyed) return;
      const L = leaflet.default;
      layer = L.maplibreGL({
        style: MAP_STYLE_URL,
        attribution: MAP_ATTRIBUTION,
      }).addTo(map);
      const glMap = layer.getMaplibreMap();
      glMap.on("load", () => hidePoliticalLayers(glMap));
    });

    return () => {
      destroyed = true;
      if (layer) map.removeLayer(layer);
    };
  }, [map]);

  return null;
}

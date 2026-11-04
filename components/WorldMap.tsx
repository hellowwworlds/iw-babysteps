"use client";

import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

/** Political names and lines. Coastlines, cities, roads, and landmarks stay. */
const HIDDEN_LAYER_IDS = [
  "boundary_2",
  "boundary_3",
  "boundary_disputed",
  "label_country_1",
  "label_country_2",
  "label_country_3",
  "label_state",
];

function hidePoliticalLayers(map: MapLibreMap) {
  for (const id of HIDDEN_LAYER_IDS) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, "visibility", "none");
    }
  }
}

export function WorldMap() {
  const node = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    if (!node.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: node.current,
      style: STYLE_URL,
      center: [8, 20],
      zoom: 1.7,
      attributionControl: false,
      hash: false,
    });
    map.addControl(
      new maplibregl.AttributionControl({ compact: false }),
      "bottom-left",
    );
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right",
    );
    mapRef.current = map;

    map.on("load", () => {
      map.resize();
      hidePoliticalLayers(map);
    });

    const resize = () => map.resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <main id="atlas">
      <div ref={node} className="map-root" role="application" aria-label="World map" />
    </main>
  );
}

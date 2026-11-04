import type { Map as MapLibreMap } from "maplibre-gl";
import type { Layer } from "leaflet";

declare module "leaflet" {
  interface MaplibreGLLayer extends Layer {
    getMaplibreMap(): MapLibreMap;
  }

  function maplibreGL(options: {
    style: string;
    attribution?: string;
  }): MaplibreGLLayer;
}

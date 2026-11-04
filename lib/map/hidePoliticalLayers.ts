import type { Map as MapLibreMap } from "maplibre-gl";
import { HIDDEN_POLITICAL_LAYER_IDS } from "./config";

export function hidePoliticalLayers(map: MapLibreMap) {
  for (const id of HIDDEN_POLITICAL_LAYER_IDS) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, "visibility", "none");
    }
  }
}

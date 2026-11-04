/** OpenFreeMap + OpenStreetMap — free for app use with visible attribution. */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

export const DEFAULT_VIEW = {
  lat: 20,
  lng: 8,
  zoom: 2,
} as const;

export const MAP_ATTRIBUTION =
  'OpenFreeMap © <a href="https://openmaptiles.org/">OpenMapTiles</a> · Data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/** Political names and lines; coastlines, cities, roads, and landmarks stay. */
export const HIDDEN_POLITICAL_LAYER_IDS = [
  "boundary_2",
  "boundary_3",
  "boundary_disputed",
  "label_country_1",
  "label_country_2",
  "label_country_3",
  "label_state",
] as const;

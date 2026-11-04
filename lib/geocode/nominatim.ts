import { placeNamesFromDetails, type PlaceNameSet } from "@/lib/placeNames/formatPlaceName";
import { outlinesForQuery } from "./outlineCatalog";
import { boundsOfPaths, buildSearchMark } from "./searchMark";
import { frameNominatimHit, pickNominatimHit, placeKind, type NominatimHit } from "./framePlace";
import type { SearchMark } from "@/types/searchMark";

const NOMINATIM_SEARCH = "https://nominatim.openstreetmap.org/search";

/** Required by Nominatim usage policy: identify the app, not a generic library UA. */
export const NOMINATIM_USER_AGENT =
  "ExploreMaps/0.1 (https://github.com/hellowwworlds/iw-babysteps; geocode)";

export type GeocodeHit = {
  lat: number;
  lng: number;
  zoom: number;
  label: string;
  maxZoom: number;
  bounds: {
    south: number;
    west: number;
    north: number;
    east: number;
  } | null;
  mark: SearchMark;
  placeNames: PlaceNameSet;
};

export async function geocodePlace(query: string): Promise<GeocodeHit | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const url = new URL(NOMINATIM_SEARCH);
  url.searchParams.set("q", trimmed);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "6");
  url.searchParams.set("addressdetails", "0");
  url.searchParams.set("namedetails", "1");
  url.searchParams.set("accept-language", "en,zh,fr,de,ru,es");

  const response = await fetch(url, {
    headers: {
      "User-Agent": NOMINATIM_USER_AGENT,
      Accept: "application/json",
    },
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!response.ok) return null;

  const rows = (await response.json()) as NominatimHit[];
  const hit = pickNominatimHit(rows, trimmed);
  if (!hit) return null;

  const frame = frameNominatimHit(hit, trimmed);
  if (!frame) return null;

  const geometry = await fetchOsmGeometry(hit);
  const catalog =
    geometry && geometry.type !== "Point"
      ? null
      : outlinesForQuery(trimmed, hit.display_name ?? "");
  const mark = buildSearchMark({
    lat: frame.lat,
    lng: frame.lng,
    kind: placeKind(hit),
    geometry,
    outlinePaths: catalog,
  });

  if (mark.style !== "pin") {
    const fitted = boundsOfPaths(mark.paths);
    if (fitted?.wraps) {
      frame.bounds = null;
      frame.zoom = Math.min(frame.zoom, 3);
    } else if (fitted) {
      frame.bounds = {
        south: fitted.south,
        west: fitted.west,
        north: fitted.north,
        east: fitted.east,
      };
    }
  }

  return {
    lat: frame.lat,
    lng: frame.lng,
    zoom: frame.zoom,
    label: frame.label,
    maxZoom: frame.maxZoom,
    bounds: frame.bounds,
    mark,
    placeNames: placeNamesFromDetails(hit.namedetails),
  };
}

const OSM_PREFIX: Record<string, string> = {
  node: "N",
  way: "W",
  relation: "R",
};

async function fetchOsmGeometry(hit: NominatimHit) {
  const prefix = hit.osm_type ? OSM_PREFIX[hit.osm_type] : undefined;
  if (!prefix || prefix === "N" || !hit.osm_id) return null;

  const kind = placeKind(hit);
  const threshold =
    kind === "river" || kind === "waterway" || kind === "country" || kind === "state"
      ? "0.015"
      : "0.003";

  const url = new URL("https://nominatim.openstreetmap.org/lookup");
  url.searchParams.set("osm_ids", `${prefix}${hit.osm_id}`);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("polygon_geojson", "1");
  url.searchParams.set("polygon_threshold", threshold);

  const response = await fetch(url, {
    headers: {
      "User-Agent": NOMINATIM_USER_AGENT,
      Accept: "application/json",
    },
    next: { revalidate: 60 * 60 * 24 },
  });
  if (!response.ok) return null;

  const rows = (await response.json()) as { geojson?: { type: string; coordinates: unknown } }[];
  return rows[0]?.geojson ?? null;
}

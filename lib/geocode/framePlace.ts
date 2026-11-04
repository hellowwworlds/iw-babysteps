/**
 * Turn a Nominatim hit into a map camera.
 *
 * Prefer the result's bounding box (fitBounds) so a river, city, or building
 * frames itself. Ignore or shrink that box when it is a point (oceans),
 * wraps the antimeridian (Alaska, New Zealand), or is inflated by remote
 * islands (Tokyo prefecture).
 */

export type NominatimHit = {
  lat: string;
  lon: string;
  display_name?: string;
  class?: string;
  category?: string;
  type?: string;
  addresstype?: string;
  importance?: number;
  boundingbox?: string[];
  osm_type?: string;
  osm_id?: number;
  namedetails?: Record<string, unknown>;
};

export type PlaceBounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

export type MapFrame = {
  lat: number;
  lng: number;
  zoom: number;
  bounds: PlaceBounds | null;
  maxZoom: number;
  label: string;
};

const KIND_MAX_ZOOM: Record<string, number> = {
  ocean: 4,
  sea: 5,
  country: 6,
  state: 7,
  region: 7,
  province: 10,
  city: 13,
  municipality: 13,
  town: 14,
  village: 15,
  hamlet: 15,
  suburb: 15,
  quarter: 15,
  neighbourhood: 15,
  river: 9,
  waterway: 9,
  canal: 9,
  highway: 16,
  pedestrian: 16,
  road: 16,
  railway: 16,
  station: 16,
};

/** If the raw box is wider than this, shrink it around the centroid. */
const KIND_MAX_SPAN: Record<string, number> = {
  province: 1,
  city: 1.6,
  municipality: 1.6,
  town: 0.6,
  village: 0.25,
  hamlet: 0.25,
  suburb: 0.2,
  quarter: 0.2,
  neighbourhood: 0.2,
  river: 40,
  waterway: 40,
  canal: 40,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function placeKind(hit: NominatimHit) {
  return hit.addresstype || hit.type || hit.category || hit.class || "";
}

function parseBox(hit: NominatimHit): PlaceBounds | null {
  const box = hit.boundingbox;
  if (!box || box.length < 4) return null;
  const south = Number(box[0]);
  const north = Number(box[1]);
  const west = Number(box[2]);
  const east = Number(box[3]);
  if (![south, north, west, east].every(Number.isFinite)) return null;
  if (north < south) return null;
  return { south, north, west, east };
}

function longitudeSpan(west: number, east: number) {
  let span = east - west;
  if (span < 0) span += 360;
  return span;
}

function spans(bounds: PlaceBounds) {
  return {
    lat: bounds.north - bounds.south,
    lng: longitudeSpan(bounds.west, bounds.east),
  };
}

function wrapsWorld(bounds: PlaceBounds) {
  return spans(bounds).lng >= 180;
}

function zoomFromSpan(spanDegrees: number, maxZoom: number) {
  const safe = clamp(spanDegrees, 0.0015, 140);
  return clamp(Math.log2(520 / safe), 2, maxZoom);
}

function shrinkAround(lat: number, lng: number, span: number): PlaceBounds | null {
  const half = span / 2;
  const south = lat - half;
  const north = lat + half;
  const west = lng - half;
  const east = lng + half;
  if (west < -180 || east > 180) return null;
  return { south, west, north, east };
}

function maxZoomFor(kind: string) {
  return KIND_MAX_ZOOM[kind] ?? 17;
}

function labelFor(hit: NominatimHit, fallback: string) {
  const primary = hit.display_name?.split(",")[0]?.trim();
  return primary || fallback;
}

export function frameNominatimHit(hit: NominatimHit, fallbackLabel: string): MapFrame | null {
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const kind = placeKind(hit);
  const maxZoom = maxZoomFor(kind);
  const label = labelFor(hit, fallbackLabel);
  const bounds = parseBox(hit);
  const pointLike = !bounds || (spans(bounds).lat < 0.004 && spans(bounds).lng < 0.004);

  if (kind === "ocean" || (kind === "sea" && pointLike)) {
    return { lat, lng, zoom: kind === "ocean" ? 3 : 4, bounds: null, maxZoom, label };
  }

  if (!bounds || wrapsWorld(bounds)) {
    const latSpan = bounds ? spans(bounds).lat : 40;
    return {
      lat,
      lng,
      zoom: zoomFromSpan(latSpan, maxZoom),
      bounds: null,
      maxZoom,
      label,
    };
  }

  const { lat: latSpan, lng: lngSpan } = spans(bounds);
  const maxSpan = KIND_MAX_SPAN[kind];
  const widest = Math.max(latSpan, lngSpan);

  if (maxSpan && widest > maxSpan) {
    const shrunk = shrinkAround(lat, lng, maxSpan);
    if (!shrunk) {
      return { lat, lng, zoom: zoomFromSpan(maxSpan, maxZoom), bounds: null, maxZoom, label };
    }
    return {
      lat,
      lng,
      zoom: zoomFromSpan(maxSpan, maxZoom),
      bounds: shrunk,
      maxZoom,
      label,
    };
  }

  if (pointLike) {
    return {
      lat,
      lng,
      zoom: maxZoom,
      bounds: null,
      maxZoom,
      label,
    };
  }

  return {
    lat,
    lng,
    zoom: zoomFromSpan(widest, maxZoom),
    bounds,
    maxZoom,
    label,
  };
}

function nameScore(displayName: string, query: string) {
  const name = displayName.split(",")[0]?.trim().toLowerCase() ?? "";
  const q = query.trim().toLowerCase();
  if (!q || !name) return 0;
  if (name === q) return 3;
  if (name.includes(q) || q.includes(name)) return 2;
  const tokens = q.split(/[\s,，、/-]+/u).filter((token) => token.length > 2);
  const hits = tokens.filter((token) => name.includes(token)).length;
  return hits > 0 ? hits : 0;
}

/** Score the on-the-ground name and translated names, not only the localized display line. */
function matchScore(hit: NominatimHit, query: string) {
  let best = nameScore(hit.display_name ?? "", query);
  const details = hit.namedetails;
  if (!details) return best;
  for (const [key, value] of Object.entries(details)) {
    if (typeof value !== "string") continue;
    if (key !== "name" && !key.startsWith("name:")) continue;
    best = Math.max(best, nameScore(value, query));
  }
  return best;
}

/** A larger outline only replaces a point when the point actually sits on it. */
function coversPoint(container: NominatimHit, point: NominatimHit) {
  const bounds = parseBox(container);
  const lat = Number(point.lat);
  const lng = Number(point.lon);
  if (!bounds || !Number.isFinite(lat) || !Number.isFinite(lng) || wrapsWorld(bounds)) return false;
  const pad = 0.01;
  return (
    lat >= bounds.south - pad &&
    lat <= bounds.north + pad &&
    lng >= bounds.west - pad &&
    lng <= bounds.east + pad
  );
}

function areaOf(hit: NominatimHit) {
  const bounds = parseBox(hit);
  if (!bounds || wrapsWorld(bounds)) return 0;
  const { lat, lng } = spans(bounds);
  return lat * lng;
}

/**
 * Nominatim often ranks a short river branch or a same-named village above the
 * feature the person meant. Prefer the important, large geometry when the
 * type is a river or sea, and prefer a nearby named area over a single point
 * (so an avenue frames the street, not one dot).
 */
export function pickNominatimHit(rows: NominatimHit[], query: string) {
  const ranked = rows
    .map((row) => {
      const kind = placeKind(row);
      const area = areaOf(row);
      let score = (row.importance ?? 0) * 5 + matchScore(row, query);
      if (kind === "river" || kind === "ocean" || kind === "sea" || kind === "waterway") {
        score += Math.min(Math.log10(area + 1e-4) + 2, 4);
        if (area > 0 && area < 0.02) score -= 2.5;
      }
      return { row, score, area };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best) return null;

  const bestBounds = parseBox(best.row);
  const bestSpans = bestBounds ? spans(bestBounds) : { lat: 0, lng: 0 };
  const pointLike = bestSpans.lat < 0.004 && bestSpans.lng < 0.004;
  if (!pointLike) return best.row;

  const neighborhood = ranked
    .filter((item) => item !== best && matchScore(item.row, query) >= 1)
    .filter((item) => item.area > best.area * 20 && item.area < 0.08)
    .filter((item) => coversPoint(item.row, best.row))
    .sort((a, b) => b.area - a.area)[0];

  return neighborhood?.row ?? best.row;
}

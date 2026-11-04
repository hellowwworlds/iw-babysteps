import type { SearchMark } from "@/types/searchMark";

type GeoJSONGeometry = {
  type: string;
  coordinates: unknown;
};

type DraftMark = Omit<SearchMark, "labelLat" | "labelLng">;

const PIN_AREA_KM2 = 1.5;
const LINE_ASPECT = 5;

/**
 * Small compact shapes (buildings, monuments) become a pin.
 * Long shapes and river lines become a curve.
 * Broad areas (cities, countries, seas, continents) become a border.
 */
export function buildSearchMark(input: {
  lat: number;
  lng: number;
  kind: string;
  geometry: GeoJSONGeometry | null;
  outlinePaths: [number, number][][] | null;
}): SearchMark {
  return finish(draftSearchMark(input));
}

function draftSearchMark(input: {
  lat: number;
  lng: number;
  kind: string;
  geometry: GeoJSONGeometry | null;
  outlinePaths: [number, number][][] | null;
}): DraftMark {
  const pin: DraftMark = {
    style: "pin",
    lat: input.lat,
    lng: input.lng,
    paths: [],
  };

  const fromGeometry = input.geometry ? markFromGeometry(input.geometry, input.kind, input.lat, input.lng) : null;
  if (fromGeometry && fromGeometry.style !== "pin") return fromGeometry;

  if (input.outlinePaths && input.outlinePaths.length > 0) {
    return {
      style: "outline",
      lat: input.lat,
      lng: input.lng,
      paths: input.outlinePaths.flatMap(splitAntimeridian),
    };
  }

  return fromGeometry ?? pin;
}

export function boundsOfPaths(paths: [number, number][][]) {
  let south = 90;
  let north = -90;
  let west = 180;
  let east = -180;
  let count = 0;
  for (const path of paths) {
    for (const [lat, lng] of path) {
      count += 1;
      south = Math.min(south, lat);
      north = Math.max(north, lat);
      west = Math.min(west, lng);
      east = Math.max(east, lng);
    }
  }
  if (count < 2) return null;
  return { south, west, north, east, wraps: east - west >= 180 };
}

function markFromGeometry(geometry: GeoJSONGeometry, kind: string, lat: number, lng: number): DraftMark | null {
  const linear = linePaths(geometry);
  if (linear.length > 0) {
    return { style: "line", lat, lng, paths: linear.flatMap(splitAntimeridian) };
  }

  const rings = outerRings(geometry);
  if (rings.length === 0) return null;

  const area = rings.reduce((sum, ring) => sum + Math.abs(ringAreaKm2(ring)), 0);
  const aspect = aspectRatio(rings);
  const linearKind = kind === "river" || kind === "waterway" || kind === "canal" || kind === "highway";

  if ((linearKind && aspect >= LINE_ASPECT) || (aspect >= 8 && area < 400_000)) {
    return {
      style: "line",
      lat,
      lng,
      paths: rings.flatMap(splitAntimeridian),
    };
  }

  if (area >= PIN_AREA_KM2) {
    return {
      style: "outline",
      lat,
      lng,
      paths: rings.flatMap(splitAntimeridian),
    };
  }

  return { style: "pin", lat, lng, paths: [] };
}

function linePaths(geometry: GeoJSONGeometry): [number, number][][] {
  if (geometry.type === "LineString") {
    return [toLatLng(geometry.coordinates as [number, number][])];
  }
  if (geometry.type === "MultiLineString") {
    return (geometry.coordinates as [number, number][][]).map(toLatLng);
  }
  return [];
}

function outerRings(geometry: GeoJSONGeometry): [number, number][][] {
  if (geometry.type === "Polygon") {
    const rings = geometry.coordinates as [number, number][][];
    return rings[0] ? [toLatLng(rings[0])] : [];
  }
  if (geometry.type === "MultiPolygon") {
    return (geometry.coordinates as [number, number][][][])
      .map((polygon) => (polygon[0] ? toLatLng(polygon[0]) : []))
      .filter((ring) => ring.length >= 4);
  }
  return [];
}

function toLatLng(ring: [number, number][]): [number, number][] {
  return ring
    .filter((pair) => Array.isArray(pair) && pair.length >= 2)
    .map(([lng, lat]) => [lat, lng]);
}

function ringAreaKm2(ring: [number, number][]) {
  if (ring.length < 4) return 0;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const [lat1, lng1] = ring[i];
    const [lat2, lng2] = ring[i + 1];
    const y1 = (lat1 * Math.PI) / 180;
    const y2 = (lat2 * Math.PI) / 180;
    sum += ((lng2 - lng1) * Math.PI) / 180 * (Math.sin(y1) + Math.sin(y2));
  }
  return (Math.abs(sum) * 6371 * 6371) / 2;
}

function aspectRatio(rings: [number, number][][]) {
  let south = 90;
  let north = -90;
  let west = 180;
  let east = -180;
  let latSum = 0;
  let count = 0;
  for (const ring of rings) {
    for (const [lat, lng] of ring) {
      south = Math.min(south, lat);
      north = Math.max(north, lat);
      west = Math.min(west, lng);
      east = Math.max(east, lng);
      latSum += lat;
      count += 1;
    }
  }
  const height = Math.max(north - south, 1e-6);
  const midLat = count ? latSum / count : 0;
  const lngSpan = Math.max(east - west, 0);
  if (lngSpan >= 180) return 1;
  const width = lngSpan * Math.cos((midLat * Math.PI) / 180);
  return Math.max(width, height) / Math.min(Math.max(width, 1e-6), height);
}

function finish(mark: DraftMark): SearchMark {
  const [labelLat, labelLng] = labelAnchor(mark);
  return { ...mark, labelLat, labelLng };
}

/** Pin: on the point. River: halfway along the longest line. Area: center of the largest ring. */
export function labelAnchor(mark: DraftMark): [number, number] {
  if (mark.style === "line") {
    const point = pointOnLongestPath(mark.paths);
    if (point) return point;
  }
  if (mark.style === "outline") {
    const point = centroidOfLargestRing(mark.paths);
    if (point) return point;
  }
  return [mark.lat, mark.lng];
}

function pointOnLongestPath(paths: [number, number][][]): [number, number] | null {
  let best: [number, number][] | null = null;
  let bestLength = 0;
  for (const path of paths) {
    const length = pathLength(path);
    if (length > bestLength) {
      best = path;
      bestLength = length;
    }
  }
  if (!best || best.length < 2) return null;

  const target = bestLength / 2;
  let walked = 0;
  for (let index = 1; index < best.length; index += 1) {
    const start = best[index - 1];
    const end = best[index];
    const segment = segmentLength(start, end);
    if (walked + segment >= target && segment > 0) {
      const ratio = (target - walked) / segment;
      return [start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio];
    }
    walked += segment;
  }
  return best[Math.floor(best.length / 2)];
}

function pathLength(path: [number, number][]) {
  let length = 0;
  for (let index = 1; index < path.length; index += 1) {
    length += segmentLength(path[index - 1], path[index]);
  }
  return length;
}

function segmentLength(start: [number, number], end: [number, number]) {
  const lat = ((start[0] + end[0]) / 2) * (Math.PI / 180);
  const dLat = end[0] - start[0];
  const dLng = (end[1] - start[1]) * Math.cos(lat);
  return Math.hypot(dLat, dLng);
}

function centroidOfLargestRing(paths: [number, number][][]): [number, number] | null {
  let best: [number, number][] | null = null;
  let bestArea = 0;
  for (const ring of paths) {
    if (ring.length < 4 || ringSpan(ring).lng >= 180) continue;
    const area = Math.abs(ringAreaKm2(ring));
    if (area > bestArea) {
      best = ring;
      bestArea = area;
    }
  }
  if (!best) return null;
  return ringCentroid(best);
}

function ringSpan(ring: [number, number][]) {
  let south = 90;
  let north = -90;
  let west = 180;
  let east = -180;
  for (const [lat, lng] of ring) {
    south = Math.min(south, lat);
    north = Math.max(north, lat);
    west = Math.min(west, lng);
    east = Math.max(east, lng);
  }
  return { lat: north - south, lng: east - west };
}

function ringCentroid(ring: [number, number][]): [number, number] {
  let twiceArea = 0;
  let latSum = 0;
  let lngSum = 0;
  for (let index = 0; index < ring.length - 1; index += 1) {
    const [lat1, lng1] = ring[index];
    const [lat2, lng2] = ring[index + 1];
    const cross = lng1 * lat2 - lng2 * lat1;
    twiceArea += cross;
    lngSum += (lng1 + lng2) * cross;
    latSum += (lat1 + lat2) * cross;
  }
  if (Math.abs(twiceArea) < 1e-12) return vertexAverage(ring);
  const centroid: [number, number] = [latSum / (3 * twiceArea), lngSum / (3 * twiceArea)];
  if (![centroid[0], centroid[1]].every(Number.isFinite)) return vertexAverage(ring);
  const span = ringSpan(ring);
  let south = 90;
  let north = -90;
  let west = 180;
  let east = -180;
  for (const [lat, lng] of ring) {
    south = Math.min(south, lat);
    north = Math.max(north, lat);
    west = Math.min(west, lng);
    east = Math.max(east, lng);
  }
  const inside =
    centroid[0] >= south - span.lat &&
    centroid[0] <= north + span.lat &&
    centroid[1] >= west - span.lng &&
    centroid[1] <= east + span.lng;
  return inside ? centroid : vertexAverage(ring);
}

function vertexAverage(ring: [number, number][]): [number, number] {
  const closed =
    ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
  const count = closed ? ring.length - 1 : ring.length;
  let lat = 0;
  let lng = 0;
  for (let index = 0; index < count; index += 1) {
    lat += ring[index][0];
    lng += ring[index][1];
  }
  return [lat / count, lng / count];
}

function splitAntimeridian(path: [number, number][]): [number, number][][] {
  if (path.length < 2) return [];
  const parts: [number, number][][] = [];
  let current: [number, number][] = [path[0]];
  for (let i = 1; i < path.length; i += 1) {
    const point = path[i];
    if (Math.abs(point[1] - current[current.length - 1][1]) > 180) {
      if (current.length >= 2) parts.push(current);
      current = [point];
    } else {
      current.push(point);
    }
  }
  if (current.length >= 2) parts.push(current);
  return parts;
}

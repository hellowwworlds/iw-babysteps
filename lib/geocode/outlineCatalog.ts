import catalog from "@/data/publicDomainOutlines.json";

type OutlineFeature = {
  names: string[];
  groups: string[];
  rings: [number, number][][];
};

const features = catalog.features as OutlineFeature[];

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, " ")
    .trim();
}

/**
 * Public-domain Natural Earth shapes for oceans and continents.
 * OpenStreetMap often stores those as a single point, which cannot be outlined.
 */
export function outlinesForQuery(query: string, displayName: string): [number, number][][] | null {
  const targets = new Set(
    [query, displayName.split(",")[0] ?? ""]
      .map(normalize)
      .filter((value) => value.length >= 2),
  );
  if (targets.size === 0) return null;

  const matched = features.filter((feature) => {
    const keys = [...feature.names, ...feature.groups].map(normalize);
    return keys.some((key) => targets.has(key));
  });
  if (matched.length === 0) return null;

  return matched.flatMap((feature) =>
    feature.rings.map((ring) => ring.map(([lng, lat]) => [lat, lng] as [number, number])),
  );
}

import type {
  Atlas,
  HydratedMention,
  SearchInterpretation,
  SearchResponse,
} from "./types";

function norm(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

function includes(haystack: string | undefined, needle: string): boolean {
  if (!haystack) return false;
  return norm(haystack).includes(needle);
}

function areaLabel(place: { locality?: string; name: string }): string {
  return place.locality?.trim() || place.name;
}

export function hydrate(atlas: Atlas): HydratedMention[] {
  const places = new Map(atlas.places.map((place) => [place.id, place]));
  const works = new Map(atlas.works.map((work) => [work.id, work]));
  return atlas.mentions.flatMap((mention) => {
    const place = places.get(mention.placeId);
    const work = works.get(mention.workId);
    if (!place || !work) return [];
    return [{ ...mention, place, work }];
  });
}

export function searchAtlas(atlas: Atlas, query: string): SearchResponse {
  const mentions = hydrate(atlas);
  const q = norm(query);

  if (!q) {
    return summarize(query, mentions, { type: "all", label: "All mapped stories" });
  }

  const workHits = mentions.filter(
    (mention) =>
      includes(mention.work.title, q) ||
      includes(mention.work.franchise, q) ||
      includes(mention.work.summary, q),
  );
  const placeHits = mentions.filter(
    (mention) =>
      includes(mention.place.name, q) ||
      includes(mention.place.locality, q) ||
      includes(mention.place.region, q) ||
      includes(mention.fictionalName, q) ||
      includes(mention.summary, q),
  );

  const workScore = workHits.length;
  const cityHits = mentions.filter((mention) => includes(mention.place.locality, q));
  const placeScore = cityHits.length || placeHits.length;

  let matched = [...new Map([...workHits, ...placeHits].map((item) => [item.id, item])).values()];

  if (matched.length === 0) {
    matched = mentions.filter(
      (mention) =>
        includes(mention.place.country, q) || includes(mention.relation.replaceAll("_", " "), q),
    );
  }

  const interpretation = interpret(query, q, workScore, placeScore, cityHits, workHits);
  return summarize(query, matched, interpretation);
}

function interpret(
  query: string,
  q: string,
  workScore: number,
  placeScore: number,
  cityHits: HydratedMention[],
  workHits: HydratedMention[],
): SearchInterpretation {
  const cityLabel = cityHits[0]?.place.locality;
  const franchise =
    workHits[0]?.work.franchise ||
    workHits[0]?.work.title;

  if (cityLabel && placeScore >= workScore && norm(cityLabel).includes(q)) {
    return { type: "place", label: `Everything mapped in ${cityLabel}` };
  }
  if (franchise && workScore >= placeScore) {
    return { type: "work", label: `Every place tied to ${franchise}` };
  }
  if (workScore && placeScore) {
    return { type: "mixed", label: `Stories and places matching “${query}”` };
  }
  if (workScore) return { type: "work", label: `Every place tied to ${franchise}` };
  if (placeScore) return { type: "place", label: `Places matching “${query}”` };
  return { type: "mixed", label: `Results for “${query}”` };
}

function summarize(
  query: string,
  mentions: HydratedMention[],
  interpretation: SearchInterpretation,
): SearchResponse {
  const workMap = new Map<string, { mentionCount: number } & (typeof mentions)[0]["work"]>();
  const areaMap = new Map<string, number>();

  for (const mention of mentions) {
    const work = workMap.get(mention.work.id) ?? { ...mention.work, mentionCount: 0 };
    work.mentionCount += 1;
    workMap.set(mention.work.id, work);
    const area = areaLabel(mention.place);
    areaMap.set(area, (areaMap.get(area) ?? 0) + 1);
  }

  return {
    query,
    interpretation,
    mentions,
    works: [...workMap.values()].sort((a, b) => b.mentionCount - a.mentionCount),
    areas: [...areaMap.entries()]
      .map(([label, mentionCount]) => ({ label, mentionCount }))
      .sort((a, b) => b.mentionCount - a.mentionCount),
  };
}

export type WorkKind = "movie" | "book" | "tv" | "author" | "other";

export type Relation =
  | "story_setting"
  | "filming_location"
  | "inspired_by"
  | "author_workplace"
  | "real_life";

export type Confidence = "confirmed" | "likely" | "disputed";

export type Place = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  locality?: string;
  region?: string;
  country?: string;
  countryNote?: string;
};

export type Work = {
  id: string;
  title: string;
  kind: WorkKind;
  year?: number;
  franchise?: string;
  summary?: string;
};

export type Mention = {
  id: string;
  workId: string;
  placeId: string;
  fictionalName?: string;
  relation: Relation;
  summary: string;
  confidence: Confidence;
  source?: string;
};

export type Atlas = {
  places: Place[];
  works: Work[];
  mentions: Mention[];
};

export type HydratedMention = Mention & {
  work: Work;
  place: Place;
};

export type SearchInterpretation =
  | { type: "work"; label: string }
  | { type: "place"; label: string }
  | { type: "mixed"; label: string }
  | { type: "all"; label: string };

export type SearchResponse = {
  query: string;
  interpretation: SearchInterpretation;
  mentions: HydratedMention[];
  works: Array<Work & { mentionCount: number }>;
  areas: Array<{ label: string; mentionCount: number }>;
};

/** Languages a visitor can pick for place names. Interface copy stays English. */
export const PLACE_LANGUAGES = [
  { id: "en", label: "English", osm: ["en"] },
  { id: "zh-Hans", label: "简体中文", osm: ["zh-Hans", "zh"] },
  { id: "zh-Hant", label: "繁體中文", osm: ["zh-Hant", "zh"] },
  { id: "fr", label: "Français", osm: ["fr"] },
  { id: "de", label: "Deutsch", osm: ["de"] },
  { id: "es", label: "Español", osm: ["es"] },
  { id: "it", label: "Italiano", osm: ["it"] },
  { id: "pt", label: "Português", osm: ["pt"] },
  { id: "nl", label: "Nederlands", osm: ["nl"] },
  { id: "pl", label: "Polski", osm: ["pl"] },
  { id: "sv", label: "Svenska", osm: ["sv"] },
  { id: "tr", label: "Türkçe", osm: ["tr"] },
  { id: "ru", label: "Русский", osm: ["ru"] },
  { id: "uk", label: "Українська", osm: ["uk"] },
  { id: "ar", label: "العربية", osm: ["ar"] },
  { id: "hi", label: "हिन्दी", osm: ["hi"] },
  { id: "th", label: "ไทย", osm: ["th"] },
  { id: "vi", label: "Tiếng Việt", osm: ["vi"] },
  { id: "ja", label: "日本語", osm: ["ja"] },
  { id: "ko", label: "한국어", osm: ["ko"] },
] as const;

export type PlaceLanguageId = (typeof PLACE_LANGUAGES)[number]["id"];

/** Language 2 is the on-the-ground name, or the English name. */
export type SecondNameMode = "local" | "en";

const LANGUAGE_IDS = new Set<string>(PLACE_LANGUAGES.map((language) => language.id));

export function isPlaceLanguageId(value: string): value is PlaceLanguageId {
  return LANGUAGE_IDS.has(value);
}

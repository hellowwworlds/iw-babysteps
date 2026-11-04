import { PLACE_LANGUAGES, type PlaceLanguageId, type SecondNameMode } from "@/lib/placeNames/languages";

/** Names copied from OpenStreetMap tags. `local` is the on-the-ground `name`. */
export type PlaceNameSet = {
  local: string | null;
  byLang: Record<string, string>;
};

export type PlaceNameLines = {
  primary: string;
  secondary: string | null;
};

export function placeNamesFromDetails(details: unknown): PlaceNameSet {
  const record = details && typeof details === "object" ? (details as Record<string, unknown>) : {};
  const local = typeof record.name === "string" ? record.name.trim() : "";
  const byLang: Record<string, string> = {};

  for (const language of PLACE_LANGUAGES) {
    for (const code of language.osm) {
      const value = record[`name:${code}`];
      if (typeof value === "string" && value.trim()) byLang[code] = value.trim();
    }
  }

  return { local: local || null, byLang };
}

function lookup(names: PlaceNameSet, languageId: PlaceLanguageId) {
  const language = PLACE_LANGUAGES.find((item) => item.id === languageId);
  if (!language) return null;
  for (const code of language.osm) {
    const value = names.byLang[code];
    if (value) return value;
  }
  return null;
}

/** Same letters, ignoring case and surrounding space. Accents and umlauts still count. */
export function samePlaceName(a: string, b: string) {
  const normalize = (value: string) => value.normalize("NFC").trim().toLowerCase();
  return normalize(a) === normalize(b);
}

/**
 * Two lines: the visitor's language, then language 2.
 * One line when either name is missing or the two strings match.
 */
export function formatPlaceName(
  names: PlaceNameSet | null | undefined,
  languageId: PlaceLanguageId,
  mode: SecondNameMode,
  fallbackLabel?: string,
): PlaceNameLines | null {
  const source = names ?? { local: null, byLang: {} };
  const userName = lookup(source, languageId);
  const secondName = mode === "en" ? lookup(source, "en") : source.local;
  const top = userName || secondName || source.local || fallbackLabel?.trim() || "";
  if (!top) return null;

  const bottom = userName ? secondName : null;
  if (!bottom || samePlaceName(top, bottom)) return { primary: top, secondary: null };
  return { primary: top, secondary: bottom };
}

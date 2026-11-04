import {
  isPlaceLanguageId,
  type PlaceLanguageId,
  type SecondNameMode,
} from "@/lib/placeNames/languages";

const LANGUAGE_KEY = "iw-place-language";
const SECOND_KEY = "iw-place-second";

export type StoredPlaceNames = {
  languageId: PlaceLanguageId;
  secondMode: SecondNameMode;
};

export function readPlaceNamePreference(): StoredPlaceNames | null {
  try {
    const languageId = globalThis.localStorage?.getItem(LANGUAGE_KEY);
    const secondMode = globalThis.localStorage?.getItem(SECOND_KEY);
    if (!languageId || !isPlaceLanguageId(languageId)) return null;
    if (secondMode !== "local" && secondMode !== "en") return null;
    return { languageId, secondMode };
  } catch {
    return null;
  }
}

export function writePlaceNamePreference(preference: StoredPlaceNames) {
  try {
    globalThis.localStorage?.setItem(LANGUAGE_KEY, preference.languageId);
    globalThis.localStorage?.setItem(SECOND_KEY, preference.secondMode);
  } catch {
    /* Private mode can block storage. The choice still applies for this visit. */
  }
}

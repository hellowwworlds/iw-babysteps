"use client";

import { useCallback, useEffect, useState } from "react";
import type { PlaceLanguageId, SecondNameMode } from "@/lib/placeNames/languages";
import { readPlaceNamePreference, writePlaceNamePreference } from "@/lib/placeNames/storage";

export function usePlaceNamePreferences() {
  const [languageId, setLanguageId] = useState<PlaceLanguageId>("en");
  const [secondMode, setSecondMode] = useState<SecondNameMode>("local");
  const [returning, setReturning] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = readPlaceNamePreference();
    if (stored) {
      setLanguageId(stored.languageId);
      setSecondMode(stored.secondMode);
      setReturning(true);
    }
    setLoaded(true);
  }, []);

  const commit = useCallback(() => {
    writePlaceNamePreference({ languageId, secondMode });
  }, [languageId, secondMode]);

  const toggleSecond = useCallback(() => {
    setSecondMode((current) => {
      const next: SecondNameMode = current === "local" ? "en" : "local";
      writePlaceNamePreference({ languageId, secondMode: next });
      return next;
    });
  }, [languageId]);

  return {
    loaded,
    returning,
    languageId,
    secondMode,
    setLanguageId,
    setSecondMode,
    commit,
    toggleSecond,
  };
}

"use client";

import { useCallback, useRef, useState } from "react";
import type { MapFocus } from "@/types/mapFocus";

export type EntryPhase = "welcome" | "map";

type GeocodePayload = {
  ok: boolean;
  lat: number;
  lng: number;
  zoom: number;
  label: string;
  maxZoom: number;
  bounds: MapFocus["bounds"];
  mark: MapFocus["mark"];
  placeNames: MapFocus["placeNames"];
};

function toMapFocus(data: GeocodePayload): MapFocus {
  return {
    lat: data.lat,
    lng: data.lng,
    zoom: data.zoom,
    label: data.label,
    maxZoom: data.maxZoom,
    bounds: data.bounds,
    mark: data.mark,
    placeNames: data.placeNames ?? { local: data.label, byLang: {} },
  };
}

async function fetchGeocode(query: string): Promise<GeocodePayload | null> {
  const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
  if (!response.ok) return null;
  const data = (await response.json()) as GeocodePayload;
  if (!data?.ok || !data.mark) return null;
  return data;
}

export function useAppEntry() {
  const [phase, setPhase] = useState<EntryPhase>("welcome");
  const [overlayExiting, setOverlayExiting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mapQuery, setMapQuery] = useState("");
  const [queuedSearch, setQueuedSearch] = useState<string | null>(null);
  const [mapFocus, setMapFocus] = useState<MapFocus | null>(null);
  const [geocodeFailed, setGeocodeFailed] = useState(false);
  const [searching, setSearching] = useState(false);
  const requestId = useRef(0);

  const lookup = useCallback((query: string, keepCurrentPlace: boolean) => {
    const trimmed = query.trim();
    const id = ++requestId.current;
    setGeocodeFailed(false);
    setQueuedSearch(trimmed || null);
    if (!trimmed) {
      setSearching(false);
      return;
    }
    if (!keepCurrentPlace) setMapFocus(null);
    setSearching(true);

    void fetchGeocode(trimmed)
      .then((data) => {
        if (id !== requestId.current) return;
        if (!data) {
          setGeocodeFailed(true);
          return;
        }
        setMapFocus(toMapFocus(data));
      })
      .catch(() => {
        if (id !== requestId.current) return;
        setGeocodeFailed(true);
      })
      .finally(() => {
        if (id === requestId.current) setSearching(false);
      });
  }, []);

  const enterMap = useCallback(() => {
    if (phase === "map" || overlayExiting) return;

    const trimmed = searchQuery.trim();
    setMapQuery(trimmed);
    lookup(trimmed, false);

    setOverlayExiting(true);
    globalThis.setTimeout(() => {
      setPhase("map");
      setOverlayExiting(false);
    }, 420);
  }, [lookup, overlayExiting, phase, searchQuery]);

  const searchOnMap = useCallback(() => {
    lookup(mapQuery, true);
  }, [lookup, mapQuery]);

  const showWelcomeOverlay = phase === "welcome" || overlayExiting;

  return {
    phase,
    showWelcomeOverlay,
    overlayExiting,
    searchQuery,
    setSearchQuery,
    mapQuery,
    setMapQuery,
    queuedSearch,
    mapFocus,
    geocodeFailed,
    searching,
    enterMap,
    searchOnMap,
  };
}

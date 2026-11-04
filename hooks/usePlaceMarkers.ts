"use client";

import { useCallback, useState } from "react";
import type { DraftMarker, PlaceMarker } from "@/types/placeMarker";

function newId() {
  return crypto.randomUUID();
}

export function usePlaceMarkers() {
  const [markers, setMarkers] = useState<PlaceMarker[]>([]);
  const [draft, setDraft] = useState<DraftMarker | null>(null);
  const [draftLabel, setDraftLabel] = useState("");
  const [draftNote, setDraftNote] = useState("");

  const beginDraft = useCallback((lat: number, lng: number) => {
    setDraft({ lat, lng });
    setDraftLabel("");
    setDraftNote("");
  }, []);

  const cancelDraft = useCallback(() => {
    setDraft(null);
    setDraftLabel("");
    setDraftNote("");
  }, []);

  const saveDraft = useCallback(() => {
    if (!draft) return;
    const label = draftLabel.trim() || "New place";
    const entry: PlaceMarker = {
      id: newId(),
      lat: draft.lat,
      lng: draft.lng,
      label,
      note: draftNote.trim(),
      createdAt: new Date().toISOString(),
    };
    setMarkers((prev) => [...prev, entry]);
    cancelDraft();
  }, [cancelDraft, draft, draftLabel, draftNote]);

  const removeMarker = useCallback((id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return {
    markers,
    draft,
    draftLabel,
    draftNote,
    setDraftLabel,
    setDraftNote,
    beginDraft,
    cancelDraft,
    saveDraft,
    removeMarker,
  };
}

"use client";

import type { Marker as LeafletMarker } from "leaflet";
import { useEffect, useRef } from "react";
import { Marker, Popup } from "react-leaflet";
import type { DraftMarker } from "@/types/placeMarker";
import { draftPinIcon } from "@/lib/map/pinIcons";
import { PlacePopupForm } from "./PlacePopupForm";

type DraftMarkerLayerProps = {
  draft: DraftMarker;
  label: string;
  note: string;
  onLabelChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function DraftMarkerLayer({
  draft,
  label,
  note,
  onLabelChange,
  onNoteChange,
  onSave,
  onCancel,
}: DraftMarkerLayerProps) {
  const markerRef = useRef<LeafletMarker | null>(null);

  useEffect(() => {
    markerRef.current?.openPopup();
  }, [draft.lat, draft.lng]);

  return (
    <Marker
      ref={markerRef}
      position={[draft.lat, draft.lng]}
      icon={draftPinIcon}
      eventHandlers={{
        click: (event) => {
          event.originalEvent.stopPropagation();
        },
      }}
    >
      <Popup className="iw-popup" closeOnClick={false} minWidth={240} maxWidth={320}>
        <PlacePopupForm
          label={label}
          note={note}
          onLabelChange={onLabelChange}
          onNoteChange={onNoteChange}
          onSave={onSave}
          onCancel={onCancel}
        />
      </Popup>
    </Marker>
  );
}

"use client";

import { MapContainer } from "react-leaflet";
import type { DraftMarker, PlaceMarker } from "@/types/placeMarker";
import { DEFAULT_VIEW } from "@/lib/map/config";
import { MapLibreBaseLayer } from "./MapLibreBaseLayer";
import { MapClickHandler } from "./MapClickHandler";
import { SavedMarkersLayer } from "./SavedMarkersLayer";
import { DraftMarkerLayer } from "./DraftMarkerLayer";
import { MapInteractionToggle } from "./MapInteractionToggle";
import { MapFlyTo } from "./MapFlyTo";
import { SearchHighlight } from "./SearchHighlight";
import type { PlaceNameLines } from "@/lib/placeNames/formatPlaceName";
import type { MapFocus } from "@/types/mapFocus";

type MapCanvasProps = {
  mapInteractive: boolean;
  mapFocus: MapFocus | null;
  placeLabel: PlaceNameLines | null;
  markers: PlaceMarker[];
  draft: DraftMarker | null;
  draftLabel: string;
  draftNote: string;
  onMapClick: (lat: number, lng: number) => void;
  onDraftLabelChange: (value: string) => void;
  onDraftNoteChange: (value: string) => void;
  onSaveDraft: () => void;
  onCancelDraft: () => void;
  onRemoveMarker: (id: string) => void;
};

export function MapCanvas({
  markers,
  draft,
  draftLabel,
  draftNote,
  onMapClick,
  onDraftLabelChange,
  onDraftNoteChange,
  onSaveDraft,
  onCancelDraft,
  onRemoveMarker,
  mapInteractive,
  mapFocus,
  placeLabel,
}: MapCanvasProps) {
  return (
    <MapContainer
      center={[DEFAULT_VIEW.lat, DEFAULT_VIEW.lng]}
      zoom={DEFAULT_VIEW.zoom}
      className="h-full w-full touch-manipulation"
      zoomControl={mapInteractive}
      scrollWheelZoom={mapInteractive}
      doubleClickZoom={mapInteractive}
      touchZoom={mapInteractive}
      dragging={mapInteractive}
      worldCopyJump
    >
      <MapInteractionToggle enabled={mapInteractive} />
      <MapFlyTo focus={mapFocus} />
      <MapLibreBaseLayer />
      <SearchHighlight mark={mapFocus?.mark ?? null} placeLabel={placeLabel} />
      {mapInteractive ? <MapClickHandler onMapClick={onMapClick} /> : null}
      <SavedMarkersLayer markers={markers} onRemove={onRemoveMarker} />
      {draft ? (
        <DraftMarkerLayer
          draft={draft}
          label={draftLabel}
          note={draftNote}
          onLabelChange={onDraftLabelChange}
          onNoteChange={onDraftNoteChange}
          onSave={onSaveDraft}
          onCancel={onCancelDraft}
        />
      ) : null}
    </MapContainer>
  );
}

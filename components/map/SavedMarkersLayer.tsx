"use client";

import { Marker, Popup } from "react-leaflet";
import type { PlaceMarker } from "@/types/placeMarker";
import { savedPinIcon } from "@/lib/map/pinIcons";

type SavedMarkersLayerProps = {
  markers: PlaceMarker[];
  onRemove: (id: string) => void;
};

export function SavedMarkersLayer({ markers, onRemove }: SavedMarkersLayerProps) {
  return (
    <>
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.lat, marker.lng]}
          icon={savedPinIcon}
          eventHandlers={{
            click: (event) => {
              event.originalEvent.stopPropagation();
            },
          }}
        >
          <Popup className="iw-popup" minWidth={240} maxWidth={320}>
            <div className="space-y-2 p-1">
              <h3 className="text-base font-semibold text-stone-900">{marker.label}</h3>
              {marker.note ? (
                <p className="text-sm leading-relaxed text-stone-600">{marker.note}</p>
              ) : null}
              <p className="text-xs text-stone-400">
                {marker.lat.toFixed(5)}, {marker.lng.toFixed(5)}
              </p>
              <button
                type="button"
                onClick={() => onRemove(marker.id)}
                className="min-h-11 w-full rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-medium text-red-800 active:bg-red-100"
              >
                Remove pin
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}

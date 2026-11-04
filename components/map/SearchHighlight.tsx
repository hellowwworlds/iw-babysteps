"use client";

import { useMemo } from "react";
import { Marker, Polygon, Polyline } from "react-leaflet";
import { areaPlaceLabel, searchPinWithLabel } from "@/lib/map/placeLabelIcon";
import type { PlaceNameLines } from "@/lib/placeNames/formatPlaceName";
import type { SearchMark } from "@/types/searchMark";

const stroke = {
  color: "#9a3412",
  weight: 3,
  opacity: 0.95,
};

type SearchHighlightProps = {
  mark: SearchMark | null;
  placeLabel: PlaceNameLines | null;
};

/** Draws the searched place: a pin, a line, or a border, plus its name. */
export function SearchHighlight({ mark, placeLabel }: SearchHighlightProps) {
  const pinIcon = useMemo(() => searchPinWithLabel(placeLabel), [placeLabel]);
  const textIcon = useMemo(() => (placeLabel ? areaPlaceLabel(placeLabel) : null), [placeLabel]);

  if (!mark) return null;

  if (mark.style === "pin") {
    return (
      <Marker
        position={[mark.lat, mark.lng]}
        icon={pinIcon}
        interactive={false}
        keyboard={false}
        zIndexOffset={800}
      />
    );
  }

  return (
    <>
      {mark.style === "line"
        ? mark.paths.map((path, index) => (
            <Polyline key={index} positions={path} pathOptions={stroke} interactive={false} />
          ))
        : mark.paths.map((path, index) => (
            <Polygon
              key={index}
              positions={path}
              pathOptions={{ ...stroke, weight: 2, fillColor: "#9a3412", fillOpacity: 0.08 }}
              interactive={false}
            />
          ))}
      {textIcon ? (
        <Marker
          position={[mark.labelLat, mark.labelLng]}
          icon={textIcon}
          interactive={false}
          keyboard={false}
          zIndexOffset={800}
        />
      ) : null}
    </>
  );
}

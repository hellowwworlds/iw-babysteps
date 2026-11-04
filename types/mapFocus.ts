import type { PlaceNameSet } from "@/lib/placeNames/formatPlaceName";
import type { SearchMark } from "@/types/searchMark";

export type MapFocus = {
  lat: number;
  lng: number;
  zoom: number;
  label: string;
  maxZoom: number;
  bounds: {
    south: number;
    west: number;
    north: number;
    east: number;
  } | null;
  mark: SearchMark;
  placeNames: PlaceNameSet;
};

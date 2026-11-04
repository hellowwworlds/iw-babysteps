/** Search highlight. Coordinates are [lat, lng]. The name is a separate overlay. */
export type SearchMark = {
  style: "pin" | "line" | "outline";
  lat: number;
  lng: number;
  paths: [number, number][][];
  /** Where the place-name label sits: above a pin, on a river, or on the largest area. */
  labelLat: number;
  labelLng: number;
};

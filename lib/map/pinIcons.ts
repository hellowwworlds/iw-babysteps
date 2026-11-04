import L from "leaflet";

const baseHtml = (color: string) =>
  `<span style="display:block;width:22px;height:22px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(28,25,20,0.35);"></span>`;

export const savedPinIcon = L.divIcon({
  className: "iw-pin-icon",
  html: baseHtml("#9a3412"),
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12],
});

export const searchPinIcon = L.divIcon({
  className: "iw-pin-icon",
  html: baseHtml("#9a3412"),
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

export const draftPinIcon = L.divIcon({
  className: "iw-pin-icon",
  html: baseHtml("#1d4ed8"),
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12],
});

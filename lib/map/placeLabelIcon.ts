import L from "leaflet";
import type { PlaceNameLines } from "@/lib/placeNames/formatPlaceName";

const PIN_DOT =
  "display:block;width:22px;height:22px;border-radius:50%;background:#9a3412;border:3px solid #fff;box-shadow:0 2px 8px rgba(28,25,20,0.35);";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function labelHtml(lines: PlaceNameLines, style: string) {
  const secondary = lines.secondary
    ? `<div class="iw-place-label-alt"><bdi>${escapeHtml(lines.secondary)}</bdi></div>`
    : "";
  return `<div class="iw-place-label" style="${style}"><div class="iw-place-label-line"><bdi>${escapeHtml(lines.primary)}</bdi></div>${secondary}</div>`;
}

/** Pin with the place name stacked above the dot. */
export function searchPinWithLabel(lines: PlaceNameLines | null) {
  const dot = `<span style="${PIN_DOT}"></span>`;
  const html = lines
    ? `<div style="position:relative;width:22px;height:22px;">${labelHtml(
        lines,
        "position:absolute;left:50%;bottom:calc(100% + 4px);transform:translateX(-50%);",
      )}${dot}</div>`
    : dot;

  return L.divIcon({
    className: "iw-pin-icon iw-search-label",
    html,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

/** Name sitting on a river or in the middle of a large area. */
export function areaPlaceLabel(lines: PlaceNameLines) {
  return L.divIcon({
    className: "iw-pin-icon iw-search-label",
    html: labelHtml(lines, "position:absolute;left:0;top:0;transform:translate(-50%,-50%);"),
    iconSize: [1, 1],
    iconAnchor: [0, 0],
  });
}

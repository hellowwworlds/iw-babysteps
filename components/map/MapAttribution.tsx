import { appCopy } from "@/lib/content/appCopy";

export function MapAttribution() {
  const { attribution } = appCopy;

  return (
    <p className="pointer-events-none absolute bottom-0 left-0 z-[500] max-w-[min(100%,20rem)] p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] text-[10px] leading-tight text-stone-800">
      {attribution.prefix}{" "}
      <a
        href="https://openmaptiles.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto underline"
      >
        {attribution.openMapTiles}
      </a>{" "}
      · {attribution.dataPrefix}{" "}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto underline"
      >
        {attribution.openStreetMap}
      </a>
    </p>
  );
}

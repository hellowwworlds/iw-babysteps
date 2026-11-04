"use client";

import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import { useMemo } from "react";
import { WelcomeOverlay } from "@/components/entry/WelcomeOverlay";
import { useAppEntry } from "@/hooks/useAppEntry";
import { usePlaceMarkers } from "@/hooks/usePlaceMarkers";
import { usePlaceNamePreferences } from "@/hooks/usePlaceNamePreferences";
import { appCopy } from "@/lib/content/appCopy";
import { formatPlaceName } from "@/lib/placeNames/formatPlaceName";
import { MapAttribution } from "./MapAttribution";
import { MapCanvas } from "./MapCanvas";

export function WorldMapShell() {
  const {
    phase,
    showWelcomeOverlay,
    overlayExiting,
    searchQuery,
    setSearchQuery,
    mapQuery,
    setMapQuery,
    queuedSearch,
    mapFocus,
    geocodeFailed,
    searching,
    enterMap,
    searchOnMap,
  } = useAppEntry();

  const names = usePlaceNamePreferences();
  const placeLabel = useMemo(() => {
    if (!mapFocus || !names.loaded) return null;
    return formatPlaceName(mapFocus.placeNames, names.languageId, names.secondMode, mapFocus.label);
  }, [mapFocus, names.languageId, names.loaded, names.secondMode]);

  const {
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
  } = usePlaceMarkers();

  const mapHint =
    phase === "map" && geocodeFailed && queuedSearch
      ? appCopy.map.searchNotFound(queuedSearch)
      : phase === "map" && mapFocus && !placeLabel
        ? appCopy.map.showingPlace(mapFocus.label)
        : appCopy.map.hint;

  const secondNameCurrent =
    names.secondMode === "local" ? appCopy.map.secondNameLocal : appCopy.map.secondNameEnglish;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-stone-300">
      <div
        className={[
          "absolute inset-0 z-0 transition-[filter,transform] duration-[420ms] ease-out",
          showWelcomeOverlay && !overlayExiting ? "scale-[1.02] brightness-[0.88]" : "scale-100 brightness-100",
        ].join(" ")}
        aria-hidden={showWelcomeOverlay}
      >
        <MapCanvas
          markers={markers}
          draft={draft}
          draftLabel={draftLabel}
          draftNote={draftNote}
          onMapClick={beginDraft}
          onDraftLabelChange={setDraftLabel}
          onDraftNoteChange={setDraftNote}
          onSaveDraft={saveDraft}
          onCancelDraft={cancelDraft}
          onRemoveMarker={removeMarker}
          mapInteractive={phase === "map" && !overlayExiting}
          mapFocus={mapFocus}
          placeLabel={placeLabel}
        />
      </div>

      {phase === "map" ? (
        <div
          className={[
            "pointer-events-none absolute inset-x-0 top-0 z-[500] flex justify-center py-3 pl-16 pr-3 sm:p-4",
            "transition-opacity duration-300",
            overlayExiting ? "opacity-0" : "opacity-100",
          ].join(" ")}
        >
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-stone-200/80 bg-white/90 px-4 py-3 text-center shadow-lg backdrop-blur-sm">
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                searchOnMap();
              }}
            >
              <label htmlFor="map-search" className="sr-only">
                {appCopy.map.searchLabel}
              </label>
              <input
                id="map-search"
                type="search"
                value={mapQuery}
                onChange={(event) => setMapQuery(event.target.value)}
                placeholder={appCopy.map.searchPlaceholder}
                autoComplete="off"
                enterKeyHint="search"
                className="min-h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-base text-stone-900 outline-none ring-stone-400 placeholder:text-stone-400 focus:ring-2"
              />
              <button
                type="submit"
                disabled={searching || mapQuery.trim().length === 0}
                className="min-h-11 shrink-0 rounded-xl bg-stone-900 px-3 text-sm font-semibold text-stone-50 disabled:opacity-50"
              >
                {appCopy.map.searchAction}
              </button>
            </form>
            {geocodeFailed && queuedSearch ? (
              <p className="mt-2 text-sm leading-snug text-stone-600" role="status">
                {appCopy.map.searchNotFound(queuedSearch)}
              </p>
            ) : null}
            {placeLabel ? (
              <div className="mt-2 text-base font-semibold leading-snug text-stone-900">
                <p>
                  <bdi>{placeLabel.primary}</bdi>
                </p>
                {placeLabel.secondary ? (
                  <p className="italic">
                    <bdi>{placeLabel.secondary}</bdi>
                  </p>
                ) : null}
              </div>
            ) : geocodeFailed ? null : (
              <p className="mt-2 text-sm leading-snug text-stone-700">{mapHint}</p>
            )}
            {names.loaded ? (
              <button
                type="button"
                className="mt-2 min-h-11 rounded-full border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800"
                onClick={names.toggleSecond}
              >
                {appCopy.map.secondNameButton(secondNameCurrent)}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <MapAttribution />

      <WelcomeOverlay
        copy={appCopy.welcome}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onEnter={() => {
          if (!names.loaded) return;
          names.commit();
          enterMap();
        }}
        visible={showWelcomeOverlay}
        exiting={overlayExiting}
        showLanguageSetup={names.loaded}
        languageId={names.languageId}
        secondMode={names.secondMode}
        onLanguageChange={names.setLanguageId}
        onSecondModeChange={names.setSecondMode}
      />
    </main>
  );
}

"use client";

import maplibregl, { type GeoJSONSource, type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HydratedMention, SearchResponse, WorkKind } from "@/lib/types";

const examples = [
  { q: "Paris", label: "What happened in Paris?" },
  { q: "Harry Potter", label: "Every Harry Potter place" },
  { q: "Carrie Bradshaw", label: "Carrie Bradshaw’s apartment" },
];

const kindLabel: Record<WorkKind, string> = {
  movie: "Movie",
  book: "Book",
  tv: "TV",
  author: "Author",
  other: "Other",
};

const relationLabel: Record<HydratedMention["relation"], string> = {
  story_setting: "Story setting",
  filming_location: "Filmed here",
  inspired_by: "Inspired by",
  author_workplace: "Wrote here",
  real_life: "Real life",
};

export function StoryAtlas() {
  const mapNode = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const dropMarker = useRef<maplibregl.Marker | null>(null);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [drop, setDrop] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/search?q=${encodeURIComponent(debounced)}`)
      .then((response) => response.json())
      .then((data: SearchResponse) => {
        if (!cancelled) setResult(data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load the atlas.");
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  useEffect(() => {
    if (!mapNode.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapNode.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [8, 48],
      zoom: 3.2,
      attributionControl: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    mapRef.current = map;

    const resize = () => map.resize();
    window.addEventListener("resize", resize);
    map.on("load", () => {
      map.resize();
      map.addSource("mentions", {
        type: "geojson",
        data: emptyGeo,
        cluster: true,
        clusterRadius: 42,
      });
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "mentions",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#1c1914",
          "circle-radius": ["step", ["get", "point_count"], 16, 6, 20, 15, 26],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#fff",
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "mentions",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-size": 12,
        },
        paint: { "text-color": "#faf5ea" },
      });
      map.addLayer({
        id: "points",
        type: "circle",
        source: "mentions",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#9a3412",
          "circle-radius": 7,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#fff",
        },
      });
    });

    map.on("click", "clusters", (event) => {
      const feature = map.queryRenderedFeatures(event.point, { layers: ["clusters"] })[0];
      const source = map.getSource("mentions") as GeoJSONSource;
      const clusterId = feature.properties?.cluster_id as number;
      source.getClusterExpansionZoom(clusterId).then((zoom) => {
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
        map.easeTo({ center: coords, zoom });
      });
    });

    map.on("click", "points", (event) => {
      const id = event.features?.[0]?.properties?.mentionId as string | undefined;
      if (id) setSelectedId(id);
    });

    map.on("mouseenter", "points", () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "points", () => {
      map.getCanvas().style.cursor = "";
    });
    map.on("mouseenter", "clusters", () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "clusters", () => {
      map.getCanvas().style.cursor = "";
    });

    map.on("click", (event) => {
      if (!addingRef.current) return;
      if (map.queryRenderedFeatures(event.point, { layers: ["points", "clusters"] }).length) return;
      const { lng, lat } = event.lngLat;
      setDrop({ lat, lng });
      dropMarker.current?.remove();
      const el = document.createElement("div");
      el.className = "drop-pin";
      dropMarker.current = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    });

    return () => {
      window.removeEventListener("resize", resize);
      dropMarker.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const addingRef = useRef(adding);
  addingRef.current = adding;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !result) return;
    const apply = () => {
      const source = map.getSource("mentions") as GeoJSONSource | undefined;
      if (!source) return;
      source.setData(toGeoJSON(result.mentions));
      if (result.mentions.length === 1) {
        const place = result.mentions[0].place;
        map.easeTo({ center: [place.lng, place.lat], zoom: 15, duration: 800 });
        return;
      }
      if (result.mentions.length > 1 && result.query) {
        const bounds = new maplibregl.LngLatBounds();
        for (const mention of result.mentions) bounds.extend([mention.place.lng, mention.place.lat]);
        map.fitBounds(bounds, { padding: 80, maxZoom: 12, duration: 800 });
      }
    };
    if (map.isStyleLoaded() && map.getSource("mentions")) apply();
    else map.once("load", apply);
  }, [result]);

  const selected = useMemo(
    () => result?.mentions.find((mention) => mention.id === selectedId) ?? null,
    [result, selectedId],
  );

  async function onSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!drop) {
      setError("Click the map to drop a pin first.");
      return;
    }
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const response = await fetch("/api/pins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, lat: drop.lat, lng: drop.lng }),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save.");
      return;
    }
    setAdding(false);
    setDrop(null);
    dropMarker.current?.remove();
    setQuery(String(payload.workTitle || payload.locality || payload.placeName));
    setDebounced(String(payload.workTitle || payload.locality || payload.placeName));
  }

  return (
    <div id="atlas">
      <div ref={mapNode} className="map-root" />
      <div className="panel top-bar">
        <div className="brand">
          <small>Real world, stories on top</small>
          <strong>Story Atlas</strong>
        </div>
        <div className="search-wrap">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a place (Paris) or a story (Harry Potter)"
            aria-label="Search the atlas"
          />
        </div>
        <div className="top-actions">
          <button type="button" onClick={() => setQuery("")}>
            All pins
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              setAdding((value) => !value);
              setError("");
            }}
          >
            {adding ? "Cancel" : "Add a place"}
          </button>
        </div>
      </div>

      <aside className="panel side">
        {adding ? (
          <form className="form-grid" onSubmit={onSave}>
            <h2 className="interpretation">Pin a story to the map</h2>
            <p className="hint">
              Click the street, café, or landmark first. Countries stay optional — the pin is the
              fact.
            </p>
            {drop ? (
              <p className="hint">
                Dropped at {drop.lat.toFixed(5)}, {drop.lng.toFixed(5)}
              </p>
            ) : (
              <p className="hint">No pin yet — click the map.</p>
            )}
            <label>
              Real place name
              <input name="placeName" required placeholder="66 Perry Street" />
            </label>
            <label>
              City / locality
              <input name="locality" placeholder="New York" />
            </label>
            <label>
              Region
              <input name="region" placeholder="Manhattan" />
            </label>
            <label>
              Country (optional, and it can be dated)
              <input name="country" placeholder="United States" />
            </label>
            <label>
              Country note
              <input name="countryNote" placeholder="Borders have changed; city is the stable key." />
            </label>
            <label>
              Work title
              <input name="workTitle" required placeholder="Sex and the City" />
            </label>
            <label>
              Franchise (if the same story spans books and films)
              <input name="franchise" placeholder="Harry Potter" />
            </label>
            <label>
              Kind
              <select name="kind" defaultValue="movie">
                <option value="movie">Movie</option>
                <option value="book">Book</option>
                <option value="tv">TV</option>
                <option value="author">Author life</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>
              Year
              <input name="year" type="number" placeholder="1998" />
            </label>
            <label>
              Name in the story
              <input name="fictionalName" placeholder="Hogwarts Great Hall" />
            </label>
            <label>
              How this place relates
              <select name="relation" defaultValue="filming_location">
                <option value="story_setting">Happens here in the story</option>
                <option value="filming_location">Filmed here</option>
                <option value="inspired_by">Inspired by this place</option>
                <option value="author_workplace">Author wrote / lived here</option>
                <option value="real_life">Real life event</option>
              </select>
            </label>
            <label>
              Confidence
              <select name="confidence" defaultValue="likely">
                <option value="confirmed">Confirmed</option>
                <option value="likely">Likely</option>
                <option value="disputed">Disputed</option>
              </select>
            </label>
            <label>
              Note
              <textarea name="summary" required placeholder="What ties this real place to the story?" />
            </label>
            <label>
              Source
              <input name="source" placeholder="Interview, credits, plaque…" />
            </label>
            {error ? <p className="error">{error}</p> : null}
            <div className="form-actions">
              <button className="primary" disabled={saving} type="submit">
                {saving ? "Saving…" : "Save to atlas"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2 className="interpretation">
              {selected
                ? selected.fictionalName || selected.place.name
                : result?.interpretation.label ?? "Loading atlas…"}
            </h2>
            <div className="chips">
              {examples.map((example) => (
                <button
                  key={example.q}
                  type="button"
                  className={query === example.q ? "active" : ""}
                  onClick={() => setQuery(example.q)}
                >
                  {example.label}
                </button>
              ))}
            </div>
            {result && !selected ? (
              <div className="meta-row">
                <span>{result.mentions.length} mapped moments</span>
                <span>{result.works.length} works</span>
                <span>{result.areas.length} places</span>
              </div>
            ) : null}
            {selected ? (
              <article className="card" style={{ borderTop: "none", cursor: "default" }}>
                <span className="badge">{kindLabel[selected.work.kind]}</span>
                <span className="badge">{relationLabel[selected.relation]}</span>
                <span className="badge">{selected.confidence}</span>
                <h3>{selected.work.title}</h3>
                <p>
                  {selected.place.name}
                  {selected.place.locality ? `, ${selected.place.locality}` : ""}
                </p>
                <p style={{ marginTop: 8 }}>{selected.summary}</p>
                <div className="chips" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(null);
                      setQuery(selected.place.locality || selected.place.name);
                    }}
                  >
                    Everything in {selected.place.locality || selected.place.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(null);
                      setQuery(selected.work.franchise || selected.work.title);
                    }}
                  >
                    All {selected.work.franchise || selected.work.title} places
                  </button>
                  <button type="button" onClick={() => setSelectedId(null)}>
                    Back to list
                  </button>
                </div>
              </article>
            ) : (
              (result?.mentions ?? []).map((mention) => (
                <article
                  key={mention.id}
                  className="card"
                  onClick={() => {
                    setSelectedId(mention.id);
                    mapRef.current?.easeTo({
                      center: [mention.place.lng, mention.place.lat],
                      zoom: 15,
                      duration: 600,
                    });
                  }}
                >
                  <span className="badge">{kindLabel[mention.work.kind]}</span>
                  <span className="badge">{relationLabel[mention.relation]}</span>
                  <h3>{mention.fictionalName || mention.place.name}</h3>
                  <p>
                    {mention.work.title} · {mention.place.locality || mention.place.name}
                  </p>
                </article>
              ))
            )}
          </>
        )}
      </aside>
      <div className="panel legend">Streets from OpenStreetMap · Stories from this atlas</div>
    </div>
  );
}

const emptyGeo: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

function toGeoJSON(mentions: HydratedMention[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: mentions.map((mention) => ({
      type: "Feature",
      properties: {
        mentionId: mention.id,
        title: mention.fictionalName || mention.place.name,
      },
      geometry: {
        type: "Point",
        coordinates: [mention.place.lng, mention.place.lat],
      },
    })),
  };
}

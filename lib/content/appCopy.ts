/**
 * All user-facing copy for the web app (and future Capacitor shell).
 * Swap brand name, logo asset, and strings here when IW design is final.
 */
export const appCopy = {
  meta: {
    title: "Explore Maps",
    description:
      "Discover and interact with a clean, borderless world map.",
  },
  loading: "Loading map…",
  welcome: {
    /** Temporary product name until IW branding is ready */
    title: "Explore Maps",
    subtitle: "Discover and interact with a clean, borderless world map.",
    searchLabel: "Search for a city or place",
    searchPlaceholder: "e.g. Paris, Tokyo, New York",
    searchHint: "We use OpenStreetMap place data to center the map on your search.",
    myLanguageLabel: "My language",
    secondNameLabel: "Also in",
    secondNameLocal: "Local language",
    secondNameEnglish: "English",
    secondNameHelp: "Each place shows your language, then the local name or English.",
    /** Shown on the main CTA; alias “Get Started” can reuse this string later */
    primaryAction: "Enter Map",
  },
  map: {
    searchLabel: "Search for a place",
    searchPlaceholder: "Search for a place",
    searchAction: "Search",
    hint: "Tap the map to drop a pin. Pinch or scroll to zoom; drag to pan.",
    showingPlace: (label: string) => `Centered on ${label}.`,
    secondNameLocal: "the local language",
    secondNameEnglish: "English",
    secondNameButton: (current: string) => `Also in ${current}`,
    searchNotFound: (query: string) =>
      `Could not find “${query.trim()}”. Try a city name or check spelling.`,
  },
  attribution: {
    prefix: "OpenFreeMap ©",
    openMapTiles: "OpenMapTiles",
    openStreetMap: "OpenStreetMap",
    dataPrefix: "Data ©",
  },
} as const;

export type AppCopy = typeof appCopy;

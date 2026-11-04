"use client";

import dynamic from "next/dynamic";
import { appCopy } from "@/lib/content/appCopy";

const WorldMapShell = dynamic(
  () => import("./WorldMapShell").then((mod) => mod.WorldMapShell),
  {
    ssr: false,
    loading: () => (
      <main className="flex h-[100dvh] items-center justify-center bg-stone-300 text-sm text-stone-600">
        {appCopy.loading}
      </main>
    ),
  },
);

export function MapPageClient() {
  return <WorldMapShell />;
}

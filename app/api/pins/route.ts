import { NextResponse } from "next/server";
import { addPin } from "@/lib/store";
import type { Confidence, Relation, WorkKind } from "@/lib/types";

const kinds: WorkKind[] = ["movie", "book", "tv", "author", "other"];
const relations: Relation[] = [
  "story_setting",
  "filming_location",
  "inspired_by",
  "author_workplace",
  "real_life",
];
const confidences: Confidence[] = ["confirmed", "likely", "disputed"];

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const title = String(body.workTitle ?? "").trim();
  const kind = body.kind as WorkKind;
  const relation = body.relation as Relation;
  const confidence = (body.confidence as Confidence) || "likely";
  const placeName = String(body.placeName ?? "").trim();
  const summary = String(body.summary ?? "").trim();

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json({ error: "Drop a pin on the map first." }, { status: 400 });
  }
  if (!placeName || !title || !summary) {
    return NextResponse.json({ error: "Place, work title, and a short note are required." }, { status: 400 });
  }
  if (!kinds.includes(kind) || !relations.includes(relation) || !confidences.includes(confidence)) {
    return NextResponse.json({ error: "Invalid type." }, { status: 400 });
  }

  const saved = await addPin({
    place: {
      name: placeName,
      lat,
      lng,
      locality: String(body.locality ?? "").trim() || undefined,
      region: String(body.region ?? "").trim() || undefined,
      country: String(body.country ?? "").trim() || undefined,
      countryNote: String(body.countryNote ?? "").trim() || undefined,
    },
    work: {
      title,
      kind,
      year: body.year ? Number(body.year) : undefined,
      franchise: String(body.franchise ?? "").trim() || undefined,
    },
    mention: {
      fictionalName: String(body.fictionalName ?? "").trim() || undefined,
      relation,
      summary,
      confidence,
      source: String(body.source ?? "").trim() || undefined,
    },
  });

  return NextResponse.json(saved);
}

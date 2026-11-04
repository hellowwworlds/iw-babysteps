import { promises as fs } from "fs";
import path from "path";
import type { Atlas, Mention, Place, Work } from "./types";

const dataPath = path.join(process.cwd(), "data", "atlas.json");

export async function readAtlas(): Promise<Atlas> {
  const raw = await fs.readFile(dataPath, "utf8");
  return JSON.parse(raw) as Atlas;
}

export async function writeAtlas(atlas: Atlas): Promise<void> {
  await fs.writeFile(dataPath, `${JSON.stringify(atlas, null, 2)}\n`, "utf8");
}

export async function addPin(input: {
  place: Omit<Place, "id">;
  work: { title: string; kind: Work["kind"]; year?: number; franchise?: string };
  mention: Omit<Mention, "id" | "workId" | "placeId">;
}): Promise<{ place: Place; work: Work; mention: Mention }> {
  const atlas = await readAtlas();
  const now = Date.now().toString(36);

  const existingPlace = atlas.places.find(
    (place) =>
      Math.abs(place.lat - input.place.lat) < 0.0003 &&
      Math.abs(place.lng - input.place.lng) < 0.0003,
  );
  const place =
    existingPlace ??
    ({
      ...input.place,
      id: `place-${now}`,
    } satisfies Place);
  if (!existingPlace) atlas.places.push(place);

  const workKey = input.work.title.trim().toLowerCase();
  const existingWork = atlas.works.find(
    (work) => work.title.trim().toLowerCase() === workKey && work.kind === input.work.kind,
  );
  const work =
    existingWork ??
    ({
      id: `work-${now}`,
      title: input.work.title.trim(),
      kind: input.work.kind,
      year: input.work.year,
      franchise: input.work.franchise?.trim() || undefined,
    } satisfies Work);
  if (!existingWork) atlas.works.push(work);

  const mention: Mention = {
    id: `mention-${now}`,
    workId: work.id,
    placeId: place.id,
    ...input.mention,
  };
  atlas.mentions.push(mention);
  await writeAtlas(atlas);
  return { place, work, mention };
}

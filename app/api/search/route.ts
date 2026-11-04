import { NextResponse } from "next/server";
import { searchAtlas } from "@/lib/search";
import { readAtlas } from "@/lib/store";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const atlas = await readAtlas();
  return NextResponse.json(searchAtlas(atlas, query));
}

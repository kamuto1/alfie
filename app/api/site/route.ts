import { NextResponse } from "next/server";
import { readStudioStore } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readStudioStore();
  return NextResponse.json(
    {
      gallery: store.gallery,
      packages: store.packages,
      settings: store.settings,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

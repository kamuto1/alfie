import { NextResponse } from "next/server";
import { readStudioStore } from "@/lib/store";
import { seedGallery, seedPackages, seedStudioSettings } from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.VERCEL && !isSupabaseConfigured()) {
    return NextResponse.json(
      { gallery: seedGallery, packages: seedPackages, settings: seedStudioSettings },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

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

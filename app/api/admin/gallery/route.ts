import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { readStudioStore, updateStudioStore } from "@/lib/store";
import type { GalleryCategory, GalleryItem } from "@/lib/types";

export const runtime = "nodejs";

const categories: GalleryCategory[] = [
  "Portraits",
  "Birthday Shoots",
  "Weddings",
  "Graduation",
  "Studio Shoots",
  "Outdoor Shoots",
  "Art by Alfie",
];
const validImageSource = (value: string) =>
  /^\/uploads\/[a-zA-Z0-9._-]+$/.test(value) || /^https:\/\//i.test(value);

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const store = await readStudioStore();
  return NextResponse.json({ gallery: store.gallery });
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const src = typeof body.src === "string" ? body.src.trim() : "";
  const category = body.category;
  if (title.length < 2 || title.length > 120) return jsonError("Photo titles must be 2–120 characters.", 400);
  if (!validImageSource(src)) return jsonError("Use an uploaded image or a secure HTTPS image URL.", 400);
  if (!categories.includes(category as GalleryCategory)) return jsonError("Choose a valid photo category.", 400);

  const item: GalleryItem = {
    id: randomUUID(),
    title,
    src,
    category: category as GalleryCategory,
    location: typeof body.location === "string" ? body.location.trim().slice(0, 120) : "",
    camera: typeof body.camera === "string" ? body.camera.trim().slice(0, 120) : "",
    lens: typeof body.lens === "string" ? body.lens.trim().slice(0, 120) : "",
    featured: body.featured === true,
    createdAt: Date.now(),
  };

  await updateStudioStore((store) => {
    store.gallery.unshift(item);
  });
  return NextResponse.json({ item }, { status: 201 });
}

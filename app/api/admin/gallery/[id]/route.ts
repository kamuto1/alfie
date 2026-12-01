import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { updateStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { id } = await context.params;
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);

  const result = await updateStudioStore((store) => {
    const item = store.gallery.find((entry) => entry.id === id);
    if (!item) return "missing";
    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (title.length < 2 || title.length > 120) return "invalid-title";
      item.title = title;
    }
    if (typeof body.src === "string") {
      const src = body.src.trim();
      if (!(/^\/uploads\/[a-zA-Z0-9._-]+$/.test(src) || /^https:\/\//i.test(src))) return "invalid-image";
      item.src = src;
    }
    if (typeof body.category === "string") {
      if (![
        "Portraits",
        "Birthday Shoots",
        "Weddings",
        "Graduation",
        "Studio Shoots",
        "Outdoor Shoots",
        "Art by Alfie",
      ].includes(body.category)) return "invalid-category";
      item.category = body.category as typeof item.category;
    }
    if (typeof body.location === "string") item.location = body.location.trim().slice(0, 120);
    if (typeof body.camera === "string") item.camera = body.camera.trim().slice(0, 120);
    if (typeof body.lens === "string") item.lens = body.lens.trim().slice(0, 120);
    if (typeof body.featured === "boolean") item.featured = body.featured;
    return "updated";
  });

  if (result === "missing") return jsonError("That photo no longer exists.", 404);
  if (result === "invalid-title") return jsonError("Photo titles must be 2–120 characters.", 400);
  if (result === "invalid-image") return jsonError("Use an uploaded image or a secure HTTPS image URL.", 400);
  if (result === "invalid-category") return jsonError("Choose a valid photo category.", 400);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { id } = await context.params;
  const deleted = await updateStudioStore((store) => {
    const index = store.gallery.findIndex((entry) => entry.id === id);
    if (index < 0) return false;
    store.gallery.splice(index, 1);
    return true;
  });
  return deleted
    ? NextResponse.json({ ok: true })
    : jsonError("That photo no longer exists.", 404);
}

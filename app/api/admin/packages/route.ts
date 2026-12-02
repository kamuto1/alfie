import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { readStudioStore, updateStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const store = await readStudioStore();
  return NextResponse.json({ packages: store.packages });
}

export async function PUT(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);
  if (!Array.isArray(body.packages)) return jsonError("Provide the complete package list.", 400);

  const updates = body.packages;
  if (updates.length > 20) return jsonError("A maximum of 20 packages can be saved.", 400);
  const packageIds = new Set<string>();
  for (const update of updates) {
    if (
      !update
      || typeof update.id !== "string"
      || !/^[a-zA-Z0-9_-]{1,100}$/.test(update.id)
      || packageIds.has(update.id)
      || typeof update.name !== "string"
      || update.name.trim().length < 2
      || update.name.trim().length > 100
      || typeof update.priceKes !== "number"
      || !Number.isSafeInteger(update.priceKes)
      || update.priceKes < 0
      || update.priceKes > 10_000_000
      || typeof update.description !== "string"
      || typeof update.unit !== "string"
      || update.unit.length > 80
      || !Array.isArray(update.features)
      || !update.features.every((feature: unknown) => typeof feature === "string" && feature.length <= 160)
    ) return jsonError("Check each package name, KES price, description and included service.", 400);
    packageIds.add(update.id);
  }

  await updateStudioStore((store) => {
    store.packages = updates.map((item) => ({
      id: item.id,
      name: item.name.trim(),
      unit: item.unit.trim().slice(0, 80),
      description: item.description.trim().slice(0, 240),
      priceKes: item.priceKes,
      featured: item.featured === true,
      features: item.features.map((feature: string) => feature.trim()).filter(Boolean).slice(0, 12),
    }));
  });

  return NextResponse.json({ ok: true, packages: updates });
}

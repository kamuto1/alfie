import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { readStudioStore, updateStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const store = await readStudioStore();
  return NextResponse.json({ addOns: store.addOns });
}

export async function PUT(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);
  if (!Array.isArray(body.addOns) || body.addOns.length > 20) {
    return jsonError("Provide up to 20 optional extras.", 400);
  }

  const ids = new Set<string>();
  for (const item of body.addOns) {
    if (
      !item
      || typeof item.id !== "string"
      || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.id)
      || ids.has(item.id)
      || typeof item.name !== "string"
      || item.name.trim().length < 2
      || item.name.trim().length > 80
      || typeof item.priceKes !== "number"
      || !Number.isSafeInteger(item.priceKes)
      || item.priceKes < 0
      || item.priceKes > 10_000_000
    ) return jsonError("Check each extra name and KES price.", 400);
    ids.add(item.id);
  }

  const addOns = body.addOns.map((item: { id: string; name: string; priceKes: number }) => ({
    id: item.id,
    name: item.name.trim(),
    priceKes: item.priceKes,
  }));
  await updateStudioStore((store) => {
    store.addOns = addOns;
  });
  return NextResponse.json({ ok: true, addOns });
}

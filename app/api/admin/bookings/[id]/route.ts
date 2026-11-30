import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { updateStudioStore } from "@/lib/store";
import type { BookingStatus } from "@/lib/types";

export const runtime = "nodejs";

const statuses: BookingStatus[] = ["New", "Confirmed", "Completed", "Cancelled"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!await isAdminRequest(request)) return unauthorized();
  const { id } = await context.params;
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);
  if (!statuses.includes(body.status as BookingStatus)) return jsonError("Choose a valid booking status.", 400);

  const updated = await updateStudioStore((store) => {
    const booking = store.bookings.find((item) => item.id === id);
    if (!booking) return false;
    booking.status = body.status as BookingStatus;
    return true;
  });
  return updated
    ? NextResponse.json({ ok: true })
    : jsonError("That booking or order no longer exists.", 404);
}

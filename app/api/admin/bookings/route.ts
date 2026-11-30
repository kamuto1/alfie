import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { unauthorized } from "@/lib/http";
import { readStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const store = await readStudioStore();
  return NextResponse.json({ bookings: store.bookings });
}

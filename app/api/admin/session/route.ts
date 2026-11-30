import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, isAdminRequest } from "@/lib/auth";
import { readStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const store = await readStudioStore();
  return NextResponse.json({
    authenticated: await isAdminRequest(request),
    setupRequired: store.admin === null,
  });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.headers.append("Set-Cookie", clearSessionCookie());
  return response;
}

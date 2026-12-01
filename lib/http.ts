import { NextResponse } from "next/server";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function unauthorized() {
  return jsonError("Sign in to manage the Pix by Craft studio.", 401);
}

export async function parseJson(request: Request) {
  try {
    return { value: (await request.json()) as Record<string, unknown>, error: null };
  } catch {
    return { value: null, error: "Request body must be valid JSON." };
  }
}

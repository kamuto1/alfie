import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSessionCookie, passwordHash } from "@/lib/auth";
import { jsonError, parseJson } from "@/lib/http";
import { readStudioStore } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const store = await readStudioStore();

  if (!store.admin) return jsonError("Finish the one-time admin setup before signing in.", 409);
  const attemptedHash = await passwordHash(password, store.admin.salt);
  const attemptedBuffer = Buffer.from(attemptedHash, "hex");
  const storedBuffer = Buffer.from(store.admin.passwordHash, "hex");
  const valid = email === store.admin.email.toLowerCase()
    && attemptedBuffer.length === storedBuffer.length
    && timingSafeEqual(attemptedBuffer, storedBuffer);

  if (!valid) return jsonError("Email or password is incorrect.", 401);

  const response = NextResponse.json({ ok: true });
  response.headers.append("Set-Cookie", await createSessionCookie(store.admin.email));
  return response;
}

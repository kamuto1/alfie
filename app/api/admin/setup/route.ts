import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSessionCookie, newPasswordSalt, passwordHash } from "@/lib/auth";
import { jsonError, parseJson } from "@/lib/http";
import { readStudioStore, tokenHash, updateStudioStore, consumeSetupCode } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const setupCode = typeof body.setupCode === "string" ? body.setupCode.trim() : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return jsonError("Enter a valid email address.", 400);
  if (password.length < 12 || password.length > 128) return jsonError("Use a password between 12 and 128 characters.", 400);
  if (!setupCode) return jsonError("Enter the one-time setup code shown in the server terminal.", 400);

  const current = await readStudioStore();
  if (current.admin) return jsonError("Admin setup has already been completed.", 409);
  const providedTokenHash = Buffer.from(tokenHash(setupCode), "hex");
  const expectedTokenHash = current.setupTokenHash ? Buffer.from(current.setupTokenHash, "hex") : Buffer.alloc(0);
  if (
    providedTokenHash.length !== expectedTokenHash.length
    || !timingSafeEqual(providedTokenHash, expectedTokenHash)
  ) {
    return jsonError("That setup code is not valid. Check the server terminal and try again.", 403);
  }

  const salt = newPasswordSalt();
  const hashedPassword = await passwordHash(password, salt);
  const created = await updateStudioStore((store) => {
    if (store.admin || store.setupTokenHash !== tokenHash(setupCode)) return false;
    store.admin = { email, salt, passwordHash: hashedPassword };
    store.setupTokenHash = null;
    return true;
  });
  if (!created) return jsonError("Admin setup has already been completed.", 409);
  await consumeSetupCode();

  const response = NextResponse.json({ ok: true });
  response.headers.append("Set-Cookie", await createSessionCookie(email));
  return response;
}

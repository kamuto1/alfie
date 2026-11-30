import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { NextRequest } from "next/server";
import { readStudioStore } from "./store";

const scryptAsync = promisify(scrypt);
const sessionCookie = "alfie_admin";
const sessionDurationSeconds = 60 * 60 * 8;

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function passwordHash(password: string, salt: string) {
  const key = await scryptAsync(password, salt, 64) as Buffer;
  return key.toString("hex");
}

export function newPasswordSalt() {
  return randomBytes(16).toString("hex");
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSessionCookie(email: string) {
  const store = await readStudioStore();
  const expiresAt = Math.floor(Date.now() / 1000) + sessionDurationSeconds;
  const payload = Buffer.from(`${email}:${expiresAt}`).toString("base64url");
  const value = `${payload}.${signature(payload, store.sessionSecret)}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${sessionCookie}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionDurationSeconds}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${sessionCookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

export async function isAdminRequest(request: NextRequest | Request) {
  const cookie = request.headers.get("cookie");
  const match = cookie?.match(/(?:^|;\s*)alfie_admin=([^;]+)/);
  if (!match) return false;

  const [payload, providedSignature] = match[1].split(".");
  if (!payload || !providedSignature) return false;

  const store = await readStudioStore();
  if (!store.admin) return false;
  if (!safeEqual(providedSignature, signature(payload, store.sessionSecret))) return false;

  const decoded = Buffer.from(payload, "base64url").toString("utf8");
  const separator = decoded.lastIndexOf(":");
  if (separator < 0) return false;
  const email = decoded.slice(0, separator);
  const expiresAt = Number(decoded.slice(separator + 1));

  return email.toLowerCase() === store.admin.email.toLowerCase()
    && Number.isSafeInteger(expiresAt)
    && expiresAt > Math.floor(Date.now() / 1000);
}

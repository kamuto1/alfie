import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, unauthorized } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getStudioUploadBucket } from "@/lib/store";

export const runtime = "nodejs";

const maxBytes = 4 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return jsonError("Choose an image file to upload.", 400);
  const extension = allowedTypes.get(file.type);
  if (!extension) return jsonError("Upload a JPEG, PNG, WebP or AVIF image.", 415);
  if (file.size < 1 || file.size > maxBytes) return jsonError("Images must be smaller than 4 MB.", 413);

  const filename = `${randomUUID()}.${extension}`;
  if (process.env.VERCEL) {
    const { data, error } = await getSupabaseAdmin()
      .storage
      .from(getStudioUploadBucket())
      .upload(filename, Buffer.from(await file.arrayBuffer()), {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });
    if (error || !data) return jsonError("The photo could not be stored. Check the studio storage setup and try again.", 502);

    const { data: publicUrl } = getSupabaseAdmin()
      .storage
      .from(getStudioUploadBucket())
      .getPublicUrl(data.path);
    return NextResponse.json({ src: publicUrl.publicUrl }, { status: 201 });
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(path.join(uploadDirectory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
  return NextResponse.json({ src: `/uploads/${filename}` }, { status: 201 });
}

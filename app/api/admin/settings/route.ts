import { metric } from "@vercel/functions";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { jsonError, parseJson, unauthorized } from "@/lib/http";
import { readStudioStore, updateStudioStore } from "@/lib/store";
import type { StudioSettings } from "@/lib/types";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return unauthorized();
  const store = await readStudioStore();
  return NextResponse.json({ settings: store.settings });
}

export async function PUT(request: NextRequest) {
  const startedAt = performance.now();
  try {
    if (!await isAdminRequest(request)) return unauthorized();
    const { value: body, error } = await parseJson(request);
    if (error || !body || !isRecord(body.settings)) {
      return jsonError(error ?? "Provide studio settings to save.", 400);
    }

    const profile = body.settings.profile;
    const bookingAvailability = body.settings.bookingAvailability;
    if (
      !isRecord(profile)
      || typeof profile.name !== "string"
      || profile.name.trim().length < 2
      || profile.name.trim().length > 80
      || typeof profile.contactEmail !== "string"
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.contactEmail.trim())
      || profile.contactEmail.trim().length > 254
      || typeof profile.whatsappNumber !== "string"
      || !/^\+?[\d\s().-]{8,24}$/.test(profile.whatsappNumber.trim())
      || typeof profile.location !== "string"
      || profile.location.trim().length > 120
      || typeof profile.instagramUrl !== "string"
      || profile.instagramUrl.length > 300
      || typeof profile.facebookUrl !== "string"
      || profile.facebookUrl.length > 300
      || typeof profile.homepageHeadline !== "string"
      || profile.homepageHeadline.trim().length < 8
      || profile.homepageHeadline.trim().length > 100
      || typeof profile.homepageIntroduction !== "string"
      || profile.homepageIntroduction.trim().length < 20
      || profile.homepageIntroduction.trim().length > 280
      || !isRecord(bookingAvailability)
      || typeof bookingAvailability.sessionBookings !== "boolean"
      || typeof bookingAvailability.printOrders !== "boolean"
    ) return jsonError("Check the studio name, contact details, and booking availability.", 400);

    const instagramUrl = profile.instagramUrl.trim();
    if (instagramUrl) {
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(instagramUrl);
      } catch {
        return jsonError("Enter a valid Instagram profile link or leave it blank.", 400);
      }
      if (
        parsedUrl.protocol !== "https:"
        || !["instagram.com", "www.instagram.com"].includes(parsedUrl.hostname)
      ) return jsonError("Use a secure instagram.com profile link or leave it blank.", 400);
    }

    const facebookUrl = profile.facebookUrl.trim();
    if (facebookUrl) {
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(facebookUrl);
      } catch {
        return jsonError("Enter a valid Facebook profile link or leave it blank.", 400);
      }
      if (
        parsedUrl.protocol !== "https:"
        || !["facebook.com", "www.facebook.com"].includes(parsedUrl.hostname)
      ) return jsonError("Use a secure facebook.com profile link or leave it blank.", 400);
    }

    const settings: StudioSettings = {
      profile: {
        name: profile.name.trim(),
        contactEmail: profile.contactEmail.trim().toLowerCase(),
        whatsappNumber: profile.whatsappNumber.replace(/\D/g, ""),
        location: profile.location.trim(),
        instagramUrl,
        facebookUrl,
        homepageHeadline: profile.homepageHeadline.trim(),
        homepageIntroduction: profile.homepageIntroduction.trim(),
      },
      bookingAvailability: {
        sessionBookings: bookingAvailability.sessionBookings,
        printOrders: bookingAvailability.printOrders,
      },
    };

    await updateStudioStore((store) => {
      store.settings = settings;
    });
    metric("studio.settings.updated", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, settings });
  } finally {
    metric("studio.settings.update_duration_ms", performance.now() - startedAt);
  }
}

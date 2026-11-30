import { randomUUID } from "node:crypto";
import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";
import { jsonError, parseJson } from "@/lib/http";
import { readStudioStore, updateStudioStore } from "@/lib/store";
import { seedAddOns } from "@/lib/seed";
import type { Booking, GalleryCategory, RequestType } from "@/lib/types";

export const runtime = "nodejs";

const categories: GalleryCategory[] = ["Weddings", "Portraits", "Commercial", "Editorial"];
const requestTypes: RequestType[] = ["Session Booking", "Print & Album Order"];

export async function POST(request: Request) {
  const startedAt = performance.now();
  try {
    return await createBooking(request);
  } finally {
    metric("studio.booking_enquiry.duration_ms", performance.now() - startedAt);
  }
}

async function createBooking(request: Request) {
  const { value: body, error } = await parseJson(request);
  if (error || !body) return jsonError(error ?? "Invalid request.", 400);

  const clientName = typeof body.clientName === "string" ? body.clientName.trim() : "";
  const clientEmail = typeof body.clientEmail === "string" ? body.clientEmail.trim().toLowerCase() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const requestType = body.requestType;
  const category = body.category;
  const eventDate = typeof body.eventDate === "string" ? body.eventDate : "";
  const packageId = typeof body.packageId === "string" ? body.packageId : "";
  const addOnIds = Array.isArray(body.addOnIds) && body.addOnIds.every((id) => typeof id === "string")
    ? body.addOnIds as string[]
    : [];

  if (clientName.length < 2 || clientName.length > 100) return jsonError("Enter a name between 2 and 100 characters.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail) || clientEmail.length > 254) return jsonError("Enter a valid email address.", 400);
  if (!requestTypes.includes(requestType as RequestType)) return jsonError("Choose a valid request type.", 400);
  if (!categories.includes(category as GalleryCategory)) return jsonError("Choose a valid photography category.", 400);
  if (!notes || notes.length > 2000) return jsonError("Add a few details (up to 2,000 characters).", 400);
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return jsonError("Choose a valid preferred date.", 400);
  if (new Set(addOnIds).size !== addOnIds.length || addOnIds.some((id) => !seedAddOns.some((addOn) => addOn.id === id))) {
    return jsonError("One or more selected print options are not available.", 400);
  }

  const current = await readStudioStore();
  const requestIsOpen = requestType === "Session Booking"
    ? current.settings.bookingAvailability.sessionBookings
    : current.settings.bookingAvailability.printOrders;
  if (!requestIsOpen) {
    metric("studio.booking_enquiry.submitted", 1, { outcome: "closed" });
    return jsonError("This request type is not accepting enquiries right now.", 409);
  }
  const studioPackage = current.packages.find((item) => item.id === packageId);
  if (!studioPackage) return jsonError("Choose a current photography package.", 400);

  const addOns = seedAddOns.filter((addOn) => addOnIds.includes(addOn.id));
  const booking: Booking = {
    id: randomUUID(),
    requestType: requestType as RequestType,
    category: category as GalleryCategory,
    clientName,
    clientEmail,
    eventDate: eventDate || "Flexible",
    packageId: studioPackage.id,
    packageName: studioPackage.name,
    addOns,
    totalKes: studioPackage.priceKes + addOns.reduce((total, addOn) => total + addOn.priceKes, 0),
    notes,
    status: "New",
    createdAt: Date.now(),
  };

  await updateStudioStore((store) => {
    store.bookings.unshift(booking);
  });

  metric("studio.booking_enquiry.submitted", 1, { outcome: "accepted" });
  return NextResponse.json(
    { booking: { id: booking.id, status: booking.status, totalKes: booking.totalKes } },
    { status: 201 },
  );
}

"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  RiArrowDownLine,
  RiArrowRightUpLine,
  RiCameraLine,
  RiCloseLine,
  RiInstagramLine,
  RiMailLine,
  RiMapPinLine,
  RiMenuLine,
} from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { formatKes } from "@/lib/format";
import { seedAddOns, seedGallery, seedPackages, seedStudioSettings } from "@/lib/seed";
import type { AddOn, Booking, GalleryCategory, GalleryItem, RequestType, StudioPackage, StudioSettings } from "@/lib/types";

const categories: Array<"All photographs" | GalleryCategory> = [
  "All photographs",
  "Weddings",
  "Portraits",
  "Commercial",
  "Editorial",
];

const testimonials = [
  {
    quote: "Alfie captured every moment of our day without ever making us feel rushed. Every photo looks clean, warm, and true to how the day felt.",
    author: "Mercy Oduor",
    occasion: "A wedding in Nakuru",
  },
  {
    quote: "Working with Alfie for our brand campaign was effortless from start to finish. Clear pricing, fast communication, and images we use everywhere.",
    author: "Maureen Mijide",
    occasion: "A brand story",
  },
  {
    quote: "My portrait session felt easy and natural. The prints and digital gallery came back quickly and looked even better than I hoped.",
    author: "Peace",
    occasion: "A portrait session",
  },
];

function PublicHeader({ studioName }: { studioName: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-30 px-5 pt-5 text-text-white sm:px-10 sm:pt-8 lg:px-16">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6">
        <a href="#" className="group flex items-center gap-3" aria-label={`${studioName} home`}>
          <span className="flex size-10 items-center justify-center rounded-full border border-text-white/50 font-editorial text-title-2-regular">A</span>
          <span className="text-title-3-semibold tracking-[0.16em]">{studioName.toLocaleUpperCase()}</span>
        </a>

        <nav className="hidden items-center gap-8 text-body-medium text-text-white/90 lg:flex">
          <a className="nav-link" href="#work">Selected work</a>
          <a className="nav-link" href="#studio">The studio</a>
          <a className="nav-link" href="#investment">Investment</a>
          <a className="nav-link" href="#contact">Contact</a>
        </nav>

        <div className="hidden items-center gap-4 sm:flex">
          <a className="text-body-medium text-text-white/80 transition-colors hover:text-text-white" href="/admin">Studio admin</a>
          <ButtonLink href="#contact" variant="secondary" trailingIcon={RiArrowRightUpLine} className="border-text-white/40 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white">
            Plan a session
          </ButtonLink>
        </div>

        <Button
          variant="secondary"
          iconOnly
          leadingIcon={menuOpen ? RiCloseLine : RiMenuLine}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          className="border-text-white/40 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white sm:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        />
      </div>

      {menuOpen && (
        <nav className="mx-auto mt-4 flex max-w-[1600px] flex-col gap-1 rounded-2xl border border-text-white/15 bg-background-full/95 p-3 text-text-primary shadow-xl backdrop-blur-md sm:hidden">
          {[
            ["Selected work", "#work"],
            ["The studio", "#studio"],
            ["Investment", "#investment"],
            ["Contact", "#contact"],
            ["Studio admin", "/admin"],
          ].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-3 text-body-medium hover:bg-background-secondary-default">
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function ImageLightbox({ item, onClose }: { item: GalleryItem; onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-editorial-ink/95 p-5 text-text-white"
      onClick={onClose}
    >
      <Button
        variant="secondary"
        iconOnly
        leadingIcon={RiCloseLine}
        aria-label="Close photograph"
        className="absolute right-5 top-5 border-text-white/20 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
        onClick={onClose}
      />
      <div className="relative flex h-[82vh] w-full max-w-6xl flex-col items-center justify-center gap-5" onClick={(event) => event.stopPropagation()}>
        <div className="relative min-h-0 flex-1 w-full">
          <Image src={item.src} alt={item.title} fill unoptimized sizes="90vw" className="object-contain" />
        </div>
        <p className="text-body-medium text-text-white/75">{item.title} · {item.location}</p>
      </div>
    </div>
  );
}

function BookingForm({
  packages,
  settings,
}: {
  packages: StudioPackage[];
  settings: StudioSettings;
}) {
  const [requestType, setRequestType] = useState<RequestType>("Session Booking");
  const [category, setCategory] = useState<GalleryCategory>("Weddings");
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Booking | null>(null);

  const selectedPackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const availableRequestTypes: RequestType[] = [
    ...(settings.bookingAvailability.sessionBookings ? ["Session Booking" as const] : []),
    ...(settings.bookingAvailability.printOrders ? ["Print & Album Order" as const] : []),
  ];
  const selectedRequestType = availableRequestTypes.includes(requestType)
    ? requestType
    : availableRequestTypes[0];
  const addOnTotal = seedAddOns
    .filter((addOn) => selectedAddOns.includes(addOn.id))
    .reduce((total, addOn) => total + addOn.priceKes, 0);

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRequestType) return;
    const form = event.currentTarget;
    setSubmitting(true);
    setErrorMessage("");
    const formData = new FormData(form);
    const payload = {
      requestType: selectedRequestType,
      category,
      clientName: formData.get("clientName"),
      clientEmail: formData.get("clientEmail"),
      eventDate: formData.get("eventDate"),
      packageId,
      addOnIds: selectedAddOns,
      notes: formData.get("notes"),
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { booking?: { id: string; status: Booking["status"]; totalKes: number }; error?: string };
      if (!response.ok || !result.booking) throw new Error(result.error ?? "Your request could not be saved.");
      setConfirmation({
        ...payload,
        id: result.booking.id,
        clientName: String(payload.clientName),
        clientEmail: String(payload.clientEmail),
        eventDate: String(payload.eventDate || "Flexible"),
        packageId,
        packageName: selectedPackage?.name ?? "Photography session",
        addOns: seedAddOns.filter((addOn) => selectedAddOns.includes(addOn.id)),
        totalKes: result.booking.totalKes,
        notes: String(payload.notes),
        status: result.booking.status,
        createdAt: Date.now(),
      });
      form.reset();
      setSelectedAddOns([]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The request could not be saved. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-7 sm:p-9" role="status">
        <p className="text-caption-1-semibold text-accent-700">Your note is with the studio</p>
        <h3 className="mt-4 font-editorial text-title-1-regular sm:text-display-3-regular">Thank you, {confirmation.clientName}.</h3>
        <p className="mt-4 max-w-xl text-body-regular text-text-secondary">
          We&apos;ve saved your {confirmation.requestType.toLowerCase()} for {confirmation.packageName}. The estimated total is {formatKes(confirmation.totalKes)}. Alfie will reply to {confirmation.clientEmail} within one working day.
        </p>
        <p className="mt-5 text-caption-1-medium text-text-tertiary">Reference {confirmation.id.slice(0, 8).toUpperCase()}</p>
        <Button className="mt-7" variant="secondary" onClick={() => setConfirmation(null)}>Send another enquiry</Button>
      </div>
    );
  }

  if (availableRequestTypes.length === 0) {
    return (
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-7 sm:p-9" role="status">
        <p className="text-caption-1-semibold text-accent-700">Enquiries are paused</p>
        <h3 className="mt-4 font-editorial text-title-1-regular sm:text-display-3-regular">
          The studio is not taking new requests right now.
        </h3>
        <p className="mt-4 text-body-regular text-text-secondary">
          For questions, email{" "}
          <a className="text-accent-700 underline" href={`mailto:${settings.profile.contactEmail}`}>
            {settings.profile.contactEmail}
          </a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submitBooking} className="space-y-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-8">
      <div className="grid gap-2 rounded-full bg-background-secondary-default p-1 sm:grid-cols-2" role="group" aria-label="Request type">
        {availableRequestTypes.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={selectedRequestType === type}
            onClick={() => setRequestType(type)}
            className={`rounded-full px-4 py-3 text-body-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring ${selectedRequestType === type ? "bg-background-primary-default text-text-primary shadow-sm" : "text-text-secondary"}`}
          >
            {type === "Session Booking" ? "Book a session" : "Order prints"}
          </button>
        ))}
      </div>

      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Input label="Your name" name="clientName" placeholder="Name" autoComplete="name" isRequired />
        <Input label="Email address" name="clientEmail" type="email" placeholder="you@example.com" autoComplete="email" isRequired />
        <Select
          label="What are we photographing?"
          selectedKey={category}
          onSelectionChange={(key) => key && setCategory(String(key) as GalleryCategory)}
          items={categories.slice(1).map((item) => ({ id: item, label: item }))}
          className="w-full"
          variant="comfortable"
        >
          {categories.slice(1).map((item) => <SelectItem key={item} id={item}>{item}</SelectItem>)}
        </Select>
        <Input label="Preferred date" name="eventDate" type="date" min={new Date().toISOString().slice(0, 10)} />
        <Select
          label="Package"
          selectedKey={selectedPackage?.id}
          onSelectionChange={(key) => key && setPackageId(String(key))}
          items={packages.map((item) => ({ id: item.id, label: item.name, price: item.priceKes }))}
          className="w-full"
          variant="comfortable"
        >
          {packages.map((item) => (
            <SelectItem key={item.id} id={item.id}>{item.name} · {formatKes(item.priceKes)}</SelectItem>
          ))}
        </Select>
        <div className="flex flex-col gap-3">
          <p className="text-body-medium text-text-primary">A little extra</p>
          {seedAddOns.map((addOn: AddOn) => (
            <Checkbox
              key={addOn.id}
              isSelected={selectedAddOns.includes(addOn.id)}
              onChange={(checked) => setSelectedAddOns((current) =>
                checked ? [...current, addOn.id] : current.filter((id) => id !== addOn.id),
              )}
            >
              <span className="flex flex-wrap gap-1.5">
                <span>{addOn.name}</span>
                <span className="text-text-secondary">+{formatKes(addOn.priceKes)}</span>
              </span>
            </Checkbox>
          ))}
        </div>
      </div>

      <Textarea
        label={selectedRequestType === "Session Booking" ? "Tell us a little about the day" : "Print notes"}
        name="notes"
        placeholder="Location, timings, image titles or anything you would like us to know…"
        rows={4}
        maxLength={2000}
        isRequired
      />

      <div className="flex flex-col gap-4 border-t border-separator-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-caption-1-medium text-text-secondary">Estimated total</p>
          <p className="text-title-2-semibold text-text-primary">{formatKes((selectedPackage?.priceKes ?? 0) + addOnTotal)}</p>
          <p className="mt-1 text-caption-1-regular text-text-tertiary">Final details confirmed personally by the studio.</p>
        </div>
        <Button type="submit" size="medium" trailingIcon={RiArrowRightUpLine} disabled={submitting || packages.length === 0}>
          {submitting ? "Sending your enquiry…" : "Send enquiry"}
        </Button>
      </div>
      {errorMessage && <p role="alert" className="rounded-xl bg-background-tertiary-error px-4 py-3 text-body-medium text-text-error-primary">{errorMessage}</p>}
    </form>
  );
}

export function PortfolioSite() {
  const [gallery, setGallery] = useState(seedGallery);
  const [packages, setPackages] = useState(seedPackages);
  const [settings, setSettings] = useState(seedStudioSettings);
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>("All photographs");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [siteError, setSiteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("The live studio collection could not be loaded.");
        return response.json() as Promise<{
          gallery: GalleryItem[];
          packages: StudioPackage[];
          settings: StudioSettings;
        }>;
      })
      .then((data) => {
        setGallery(data.gallery);
        setPackages(data.packages);
        setSettings(data.settings);
        setSiteError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSiteError(error instanceof Error ? error.message : "The live studio collection could not be loaded.");
      });
    return () => controller.abort();
  }, []);

  const filteredGallery = useMemo(
    () => selectedCategory === "All photographs"
      ? gallery
      : gallery.filter((item) => item.category === selectedCategory),
    [gallery, selectedCategory],
  );

  return (
    <main>
      <section className="hero relative flex min-h-[42rem] items-end overflow-hidden text-text-white">
        <HeroSlideshow gallery={gallery} />
        <PublicHeader studioName={settings.profile.name} />
        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-start px-6 pb-28 pt-36 sm:px-10 sm:pb-36 lg:px-16 lg:pb-44">
          <p className="mb-6 max-w-md text-body-medium text-text-white/80">
            Photographer in {settings.profile.location} · Available worldwide
          </p>
          <h1 className="max-w-5xl font-editorial text-display-2-regular leading-[0.98] text-text-white sm:text-display-1-regular lg:text-[6.25rem] lg:leading-[0.98]">
            Photographs that keep the feeling.
          </h1>
          <p className="mt-7 max-w-lg text-body-regular text-text-white/80 sm:text-title-3-regular">
            Honest frames for weddings, people and places worth remembering.
          </p>
          <a href="#work" className="mt-9 inline-flex items-center gap-3 text-body-medium text-text-white">
            Explore selected work
            <span className="flex size-10 items-center justify-center rounded-full border border-text-white/45">
              <RiArrowDownLine className="size-4" aria-hidden />
            </span>
          </a>
        </div>
        <p className="absolute bottom-8 right-7 z-10 hidden text-caption-1-medium text-text-white/70 [writing-mode:vertical-rl] lg:block">
          Natural light · Human stories
        </p>
      </section>

      <section id="work" className="scroll-mt-8 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col gap-8 border-b border-separator-border pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-caption-1-semibold text-accent-700">Selected photographs</p>
              <h2 className="mt-4 font-editorial text-display-3-regular text-text-primary sm:text-display-2-regular">A few things we have seen.</h2>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Filter photographs">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "primary" : "secondary"}
                  size="small"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {siteError && <p role="status" className="mt-5 text-body-medium text-text-error-primary">{siteError}</p>}

          {filteredGallery.length ? (
            <div className="gallery-grid mt-10">
              {filteredGallery.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`gallery-item group text-start ${index % 5 === 1 ? "gallery-item-tall" : ""}`}
                  onClick={() => setLightboxItem(item)}
                  aria-label={`Open ${item.title}`}
                >
                  <span className="gallery-image relative block overflow-hidden bg-background-secondary-default">
                    <Image src={item.src} alt={item.title} width={1100} height={1400} unoptimized sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
                    <span className="absolute inset-0 bg-editorial-ink/0 transition-colors duration-300 group-hover:bg-editorial-ink/20" />
                    <span className="gallery-open absolute bottom-4 right-4 flex size-11 translate-y-2 items-center justify-center rounded-full bg-background-primary-default text-text-primary opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <RiArrowRightUpLine className="size-5" aria-hidden />
                    </span>
                  </span>
                  <span className="mt-4 flex items-start justify-between gap-4">
                    <span>
                      <span className="block text-body-medium text-text-primary">{item.title}</span>
                      <span className="mt-1 block text-caption-1-regular text-text-secondary">{item.category} · {item.location}</span>
                    </span>
                    <span className="shrink-0 text-caption-1-regular text-text-tertiary">{String(index + 1).padStart(2, "0")}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-body-regular text-text-secondary">No photographs in this collection yet.</p>
          )}
        </div>
      </section>

      <section id="studio" className="scroll-mt-8 bg-background-secondary-default px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-20">
          <div className="studio-image-wrap relative min-h-[400px] overflow-hidden sm:min-h-[600px]">
            <Image
              src="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1200&q=88"
              alt="A camera ready for a portrait in natural light"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute bottom-5 left-5 max-w-[220px] bg-background-primary-default/95 p-4 backdrop-blur-sm">
              <p className="font-editorial text-title-2-regular text-text-primary">“Good light tells the truth.”</p>
            </div>
          </div>

          <div className="max-w-2xl py-4">
            <p className="text-caption-1-semibold text-accent-700">A calm way of seeing</p>
            <h2 className="mt-5 font-editorial text-display-3-regular leading-tight text-text-primary sm:text-display-2-regular">
              A little less posing. A lot more feeling.
            </h2>
            <p className="mt-7 max-w-xl text-body-regular leading-relaxed text-text-secondary sm:text-title-3-regular">
              {settings.profile.name} is a small photography studio based in {settings.profile.location}. We make thoughtful pictures in good light, give the day room to unfold, and deliver finished work with the same care we bring to making it.
            </p>
            <div className="mt-10 grid gap-6 border-t border-border-button-default pt-7 sm:grid-cols-2">
              <div>
                <RiCameraLine className="size-5 text-accent-700" aria-hidden />
                <h3 className="mt-4 text-body-semibold text-text-primary">Made slowly, finished carefully</h3>
                <p className="mt-2 text-body-regular leading-relaxed text-text-secondary">Medium-format digital and 120 film, with natural colour and photographs that feel like you.</p>
              </div>
              <div>
                <RiMapPinLine className="size-5 text-accent-700" aria-hidden />
                <h3 className="mt-4 text-body-semibold text-text-primary">At home in {settings.profile.location}</h3>
                <p className="mt-2 text-body-regular leading-relaxed text-text-secondary">Photographing across Kenya and wherever a story takes us.</p>
              </div>
            </div>
            <a href="#contact" className="mt-9 inline-flex items-center gap-2 text-body-medium text-accent-700">
              Get to know the studio <RiArrowRightUpLine className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <section id="investment" className="scroll-mt-8 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-6 pb-10 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="text-caption-1-semibold text-accent-700">Clear from the start</p>
              <h2 className="mt-4 font-editorial text-display-3-regular text-text-primary sm:text-display-2-regular">Time well framed.</h2>
            </div>
            <p className="max-w-lg text-body-regular leading-relaxed text-text-secondary md:justify-self-end">
              Thoughtful coverage, delivered with care. Every package is priced in Kenyan shillings; get in touch if your plans need something different.
            </p>
          </div>

          <div className="package-list border-t border-separator-border">
            {packages.map((item) => (
              <article key={item.id} className={`package-row grid gap-5 border-b border-separator-border py-8 sm:py-10 lg:grid-cols-[1fr_0.8fr_0.55fr] lg:items-start ${item.featured ? "package-featured" : ""}`}>
                <div>
                  <p className="text-caption-1-medium text-text-secondary">{item.unit}</p>
                  <h3 className="mt-2 font-editorial text-title-1-regular text-text-primary sm:text-display-3-regular">{item.name}</h3>
                  <p className="mt-3 max-w-md text-body-regular leading-relaxed text-text-secondary">{item.description}</p>
                </div>
                <ul className="grid gap-x-5 gap-y-2 text-body-regular text-text-secondary sm:grid-cols-2 lg:grid-cols-1">
                  {item.features.map((feature) => <li key={feature} className="flex gap-2"><span className="text-accent-700">·</span>{feature}</li>)}
                </ul>
                <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end">
                  <p className="text-title-2-semibold text-text-primary">{formatKes(item.priceKes)}</p>
                  <a href="#contact" className="inline-flex items-center gap-2 text-body-medium text-accent-700">
                    Ask about this <RiArrowRightUpLine className="size-4" aria-hidden />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-editorial-ink px-5 py-20 text-text-white sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1100px]">
          <p className="text-caption-1-medium text-text-white/65">The kind words stay with us</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {testimonials.map((item) => (
              <figure key={item.author} className="border-t border-text-white/25 pt-6">
                <blockquote className="font-editorial text-title-2-regular leading-snug text-text-white sm:text-title-1-regular">“{item.quote}”</blockquote>
                <figcaption className="mt-7">
                  <p className="text-body-medium text-text-white">{item.author}</p>
                  <p className="mt-1 text-caption-1-regular text-text-white/60">{item.occasion}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-8 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-caption-1-semibold text-accent-700">Let&apos;s make something worth keeping</p>
            <h2 className="mt-5 font-editorial text-display-3-regular leading-tight text-text-primary sm:text-display-2-regular">
              Tell us what you&apos;re thinking.
            </h2>
            <p className="mt-6 max-w-md text-body-regular leading-relaxed text-text-secondary">
              A date, a place, a small idea taking shape. Send a note and Alfie will get back to you within one working day.
            </p>
            <div className="mt-9 flex flex-col gap-4 border-t border-separator-border pt-6">
              <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={`mailto:${settings.profile.contactEmail}`}>
                <RiMailLine className="size-5 text-accent-700" aria-hidden /> {settings.profile.contactEmail}
              </a>
              {settings.profile.instagramUrl && (
                <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={settings.profile.instagramUrl} target="_blank" rel="noreferrer">
                  <RiInstagramLine className="size-5 text-accent-700" aria-hidden /> Find us on Instagram
                </a>
              )}
              <p className="inline-flex items-center gap-3 text-body-medium text-text-secondary">
                <RiMapPinLine className="size-5 text-accent-700" aria-hidden /> {settings.profile.location} · On location
              </p>
            </div>
          </div>
          <BookingForm packages={packages} settings={settings} />
        </div>
      </section>

      <footer className="border-t border-separator-border px-5 py-7 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 text-caption-1-regular text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <a href="#" className="tracking-[0.16em] text-body-medium text-text-primary">{settings.profile.name.toLocaleUpperCase()}</a>
          <p>Photographs with feeling. Based in {settings.profile.location}.</p>
          <div className="flex items-center gap-5">
            <a href="#work" className="hover:text-text-primary">Selected work</a>
            <a href="/admin" className="hover:text-text-primary">Studio admin</a>
          </div>
        </div>
      </footer>

      {lightboxItem && <ImageLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />}
    </main>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  RiArrowDownLine,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiArrowUpLine,
  RiCameraLine,
  RiCloseLine,
  RiFacebookCircleFill,
  RiInstagramLine,
  RiMailLine,
  RiMapPinLine,
  RiMenuLine,
  RiPaletteLine,
  RiPhoneLine,
  RiSparklingLine,
  RiWhatsappFill,
} from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { formatKes } from "@/lib/format";
import { getWhatsAppHref } from "@/lib/whatsapp";
import { seedAddOns, seedGallery, seedPackages, seedStudioSettings } from "@/lib/seed";
import type { AddOn, GalleryCategory, GalleryItem, RequestType, StudioPackage, StudioSettings } from "@/lib/types";
import { cx } from "@/utils/cx";

const photoCategories: GalleryCategory[] = [
  "Portraits",
  "Birthday Shoots",
  "Weddings",
  "Graduation",
  "Studio Shoots",
  "Outdoor Shoots",
];

const artCategory: GalleryCategory = "Art by Alfie";
const galleryFilters: Array<"All work" | GalleryCategory> = ["All work", ...photoCategories];
const INITIAL_VISIBLE = 18;

const collectionCovers: Partial<Record<GalleryCategory, string>> = {
  Portraits: "frame-010",
  "Birthday Shoots": "frame-031",
  Weddings: "frame-081",
  Graduation: "frame-068",
  "Studio Shoots": "frame-006",
  "Outdoor Shoots": "frame-054",
};
const studioShotId = "frame-032";

type HeroPalette = { tint: string; tintDeep: string; accent: string; accentSoft: string };
const heroPalettes: Record<string, HeroPalette> = {
  "frame-011": { tint: "#661518", tintDeep: "#370b0d", accent: "#e56166", accentSoft: "#f2b0b2" },
  "frame-073": { tint: "#186240", tintDeep: "#0d3522", accent: "#61e5a8", accentSoft: "#b0f2d3" },
  "frame-030": { tint: "#793e11", tintDeep: "#432209", accent: "#e59a61", accentSoft: "#f2cdb0" },
  "frame-026": { tint: "#355d19", tintDeep: "#1c300d", accent: "#98e561", accentSoft: "#ccf2b0" },
};
const fallbackPalette: HeroPalette = { tint: "#3a2a1c", tintDeep: "#211610", accent: "#d8b48a", accentSoft: "#ecd7bd" };

const categoryBlurbs: Partial<Record<GalleryCategory, string>> = {
  Portraits: "Quiet, confident frames of who you are.",
  "Birthday Shoots": "Cake, colour and a reason to celebrate.",
  Weddings: "The vows, the people, the whole story.",
  Graduation: "The cap, the gown, the hard work paid off.",
  "Studio Shoots": "Clean light and backdrops, fully styled.",
  "Outdoor Shoots": "Golden hour, open air, real places.",
};

const testimonials = [
  {
    quote: "Pix by Craft made our wedding day feel effortless. Every frame is warm, honest and completely us.",
    author: "Mercy Oduor",
    occasion: "A wedding",
  },
  {
    quote: "My graduation shoot was quick and fun, and the photos arrived before I even asked. Everyone keeps asking who took them.",
    author: "Maureen Mijide",
    occasion: "A graduation session",
  },
  {
    quote: "The birthday studio session was such a good idea. The cake, the lights, the whole set — we still use those photos everywhere.",
    author: "Peace",
    occasion: "A birthday shoot",
  },
];

function Wordmark({ studioName, light = false }: { studioName: string; light?: boolean }) {
  return (
    <a href="#" className="group flex items-center gap-3" aria-label={`${studioName} home`}>
      <span
        className={cx(
          "flex size-10 items-center justify-center rounded-full border font-editorial text-title-2-regular transition-colors",
          light ? "border-text-white/50 text-text-white" : "border-border-button-default text-text-primary",
        )}
      >
        P
      </span>
      <span className="flex flex-col leading-none">
        <span className={cx("text-title-3-semibold tracking-[0.16em]", light ? "text-text-white" : "text-text-primary")}>
          {studioName.toLocaleUpperCase()}
        </span>
        <span className={cx("mt-1.5 text-caption-1-medium tracking-[0.18em]", light ? "text-text-white/60" : "text-text-tertiary")}>
          ART BY ALFIE
        </span>
      </span>
    </a>
  );
}

function PublicHeader({ settings }: { settings: StudioSettings }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links: Array<[string, string]> = [
    ["Selected work", "#work"],
    ["Collections", "#collections"],
    ["Art by Alfie", "#art"],
    ["The studio", "#studio"],
    ["Investment", "#investment"],
    ["Contact", "#contact"],
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-30 px-5 pt-5 text-text-white sm:px-10 sm:pt-7 lg:px-16">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6">
        <Wordmark studioName={settings.profile.name} light />

        <nav className="hidden items-center gap-7 text-body-medium text-text-white/85 xl:flex">
          {links.slice(0, 5).map(([label, href]) => (
            <a className="nav-link" href={href} key={href}>{label}</a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 sm:flex">
          <a className="text-caption-1-medium text-text-white/65 transition-colors hover:text-text-white" href="/admin">Studio admin</a>
          <ButtonLink
            href="#contact"
            variant="secondary"
            trailingIcon={RiArrowRightUpLine}
            className="border-text-white/40 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
          >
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
          {[...links, ["Studio admin", "/admin"]].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-3 text-body-medium hover:bg-background-secondary-default">
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function ImageLightbox({
  items,
  startIndex,
  onClose,
}: {
  items: GalleryItem[];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const item = items[index];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && items.length > 1) setIndex((current) => (current + 1) % items.length);
      if (event.key === "ArrowLeft" && items.length > 1) setIndex((current) => (current - 1 + items.length) % items.length);
    }
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [items.length, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-editorial-ink/95 p-4 text-text-white sm:p-8"
      onClick={onClose}
    >
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between sm:inset-x-8 sm:top-6">
        <p className="text-caption-1-medium text-text-white/70">
          {String(index + 1).padStart(2, "0")} <span className="text-text-white/35">/</span> {String(items.length).padStart(2, "0")}
        </p>
        <Button
          variant="secondary"
          iconOnly
          leadingIcon={RiCloseLine}
          aria-label="Close photograph"
          className="border-text-white/20 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
          onClick={onClose}
        />
      </div>

      <div
        className="relative flex h-[84vh] w-full max-w-6xl flex-col items-center justify-center gap-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative min-h-0 w-full flex-1">
          <Image src={item.src} alt={item.title} fill unoptimized sizes="92vw" className="object-contain" />
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <p className="font-editorial text-title-2-regular">{item.title}</p>
            <p className="mt-1 text-caption-1-medium text-text-white/60">{item.category} · {item.location}</p>
          </div>
          {items.length > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                iconOnly
                leadingIcon={RiArrowLeftLine}
                aria-label="Previous photograph"
                className="border-text-white/20 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
                onClick={() => setIndex((current) => (current - 1 + items.length) % items.length)}
              />
              <Button
                variant="secondary"
                iconOnly
                leadingIcon={RiArrowRightLine}
                aria-label="Next photograph"
                className="border-text-white/20 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
                onClick={() => setIndex((current) => (current + 1) % items.length)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookingForm({ packages, addOns, settings }: { packages: StudioPackage[]; addOns: AddOn[]; settings: StudioSettings }) {
  const [requestType, setRequestType] = useState<RequestType>("Session Booking");
  const [category, setCategory] = useState<GalleryCategory>("Portraits");
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);

  const selectedPackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const availableRequestTypes: RequestType[] = [
    ...(settings.bookingAvailability.sessionBookings ? ["Session Booking" as const] : []),
    ...(settings.bookingAvailability.printOrders ? ["Print & Album Order" as const] : []),
  ];
  const selectedRequestType = availableRequestTypes.includes(requestType) ? requestType : availableRequestTypes[0];
  const addOnTotal = addOns
    .filter((addOn) => selectedAddOns.includes(addOn.id))
    .reduce((total, addOn) => total + addOn.priceKes, 0);

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRequestType) return;
    const formData = new FormData(event.currentTarget);
    const selectedAddOnNames = addOns
      .filter((addOn) => selectedAddOns.includes(addOn.id))
      .map((addOn) => `${addOn.name} (${formatKes(addOn.priceKes)})`);
    const totalKes = (selectedPackage?.priceKes ?? 0) + addOnTotal;
    const message = [
      `Hello ${settings.profile.name}, I’d like to ${selectedRequestType === "Session Booking" ? "book a session" : "order prints or an album"}.`,
      `Name: ${String(formData.get("clientName") ?? "").trim()}`,
      `Email: ${String(formData.get("clientEmail") ?? "").trim()}`,
      `Request: ${selectedRequestType}`,
      `Category: ${category}`,
      `Preferred date: ${String(formData.get("eventDate") ?? "").trim() || "Flexible"}`,
      `Package: ${selectedPackage?.name ?? "Photography session"}`,
      ...(selectedAddOnNames.length ? [`Extras: ${selectedAddOnNames.join(", ")}`] : []),
      `Estimated total: ${formatKes(totalKes)}`,
      `Details: ${String(formData.get("notes") ?? "").trim()}`,
    ].join("\n");

    window.location.assign(getWhatsAppHref(message, settings.profile.whatsappNumber));
  }

  if (availableRequestTypes.length === 0) {
    return (
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-7 sm:p-9" role="status">
        <p className="text-caption-1-semibold text-accent-700">Enquiries are paused</p>
        <h3 className="mt-4 font-editorial text-title-1-regular sm:text-display-3-regular">
          The studio is not taking new requests right now.
        </h3>
        <p className="mt-4 text-body-regular text-text-secondary">For questions, message the studio on WhatsApp.</p>
        <a href={getWhatsAppHref(`Hello ${settings.profile.name}, I have a question about photography.`, settings.profile.whatsappNumber)} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-body-medium text-accent-700">
          <RiWhatsappFill className="size-5" aria-hidden /> Message on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submitBooking} className="space-y-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-8">
      <div className="grid gap-2 rounded-2xl bg-background-secondary-default p-1 sm:grid-cols-2 sm:rounded-full" role="group" aria-label="Request type">
        {availableRequestTypes.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={selectedRequestType === type}
            onClick={() => setRequestType(type)}
            className={cx(
              "rounded-xl px-4 py-3 text-body-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:rounded-full",
              selectedRequestType === type ? "bg-background-primary-default text-text-primary shadow-sm" : "text-text-secondary",
            )}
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
          items={photoCategories.map((item) => ({ id: item, label: item }))}
          className="w-full"
          variant="comfortable"
        >
          {photoCategories.map((item) => <SelectItem key={item} id={item}>{item}</SelectItem>)}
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
          {addOns.map((addOn) => (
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
        <Button type="submit" size="medium" trailingIcon={RiWhatsappFill} disabled={packages.length === 0}>
          Continue in WhatsApp
        </Button>
      </div>
      <p className="text-caption-1-regular text-text-tertiary">WhatsApp will open with your details ready. Tap Send there to complete your enquiry.</p>
    </form>
  );
}

export function PortfolioSite() {
  const [gallery, setGallery] = useState(seedGallery);
  const [packages, setPackages] = useState(seedPackages);
  const [addOns, setAddOns] = useState(seedAddOns);
  const [settings, setSettings] = useState(seedStudioSettings);
  const [selectedCategory, setSelectedCategory] = useState<(typeof galleryFilters)[number]>("All work");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [lightbox, setLightbox] = useState<{ items: GalleryItem[]; index: number } | null>(null);
  const [siteError, setSiteError] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [heroSlideId, setHeroSlideId] = useState<string | null>(
    () => seedGallery.find((item) => item.featured && item.category !== artCategory)?.id ?? null,
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("The live studio collection could not be loaded.");
        return response.json() as Promise<{
          gallery: GalleryItem[];
          packages: StudioPackage[];
          addOns: AddOn[];
          settings: StudioSettings;
        }>;
      })
      .then((data) => {
        setGallery(data.gallery);
        setPackages(data.packages);
        setAddOns(data.addOns);
        setSettings(data.settings);
        setSiteError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSiteError(error instanceof Error ? error.message : "The live studio collection could not be loaded.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const updateBackToTopVisibility = () => setShowBackToTop(window.scrollY > 480);

    updateBackToTopVisibility();
    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateBackToTopVisibility);
  }, []);

  const heroIds = useMemo(
    () => gallery.filter((item) => item.featured && item.category !== artCategory).slice(0, 4).map((item) => item.id),
    [gallery],
  );
  const reservedIds = useMemo(
    () => new Set<string>([...heroIds, ...Object.values(collectionCovers).filter((id): id is string => Boolean(id)), studioShotId]),
    [heroIds],
  );
  const photoGallery = useMemo(
    () => gallery.filter((item) => item.category !== artCategory && !reservedIds.has(item.id)),
    [gallery, reservedIds],
  );
  const artworks = useMemo(() => gallery.filter((item) => item.category === artCategory), [gallery]);
  const studioShot = useMemo(() => gallery.find((item) => item.id === studioShotId), [gallery]);
  const filteredGallery = useMemo(
    () => selectedCategory === "All work"
      ? photoGallery
      : photoGallery.filter((item) => item.category === selectedCategory),
    [photoGallery, selectedCategory],
  );
  const visibleGallery = filteredGallery.slice(0, visibleCount);
  const heroPalette = (heroSlideId && heroPalettes[heroSlideId]) || fallbackPalette;

  function chooseCategory(category: GalleryCategory) {
    setSelectedCategory(category);
    setVisibleCount(INITIAL_VISIBLE);
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseFilter(filter: (typeof galleryFilters)[number]) {
    setSelectedCategory(filter);
    setVisibleCount(INITIAL_VISIBLE);
  }

  return (
    <main>
      <section
        className="hero-stage relative flex min-h-[36rem] items-end overflow-hidden text-text-white sm:min-h-[42rem] lg:min-h-[46rem] lg:items-stretch"
        style={{
          "--hero-tint": heroPalette.tint,
          "--hero-tint-deep": heroPalette.tintDeep,
          "--hero-accent": heroPalette.accent,
          "--hero-accent-soft": heroPalette.accentSoft,
        } as CSSProperties}
      >
        <HeroSlideshow gallery={gallery} onActiveChange={setHeroSlideId} />
        <PublicHeader settings={settings} />
        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 pb-24 pt-32 sm:px-10 sm:pb-28 lg:order-1 lg:mx-0 lg:w-[46%] lg:max-w-none lg:self-center lg:py-24 lg:pl-16 lg:pr-8">
          <div className="max-w-xl lg:max-w-[35rem]">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-semibold uppercase tracking-[0.22em] text-text-white/70">
              <span>Photography studio · {settings.profile.location}</span>
              <span className="hero-accent-dot inline-block size-1 rounded-full" />
              <span>Available for travel</span>
            </p>
            <h1 className="mt-5 font-editorial text-[2.5rem] leading-[1.04] text-text-white sm:text-[3.25rem] lg:text-[4rem]">
              {settings.profile.homepageHeadline || "Photographs that keep the feeling."}
            </h1>
            <p className="mt-4 max-w-md text-body-regular text-text-white/75">
              {settings.profile.homepageIntroduction || "Weddings, portraits, birthdays and graduations — with pop-art portraits under Art by Alfie."}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <ButtonLink
                href="#work"
                variant="secondary"
                trailingIcon={RiArrowDownLine}
                className="border-text-white/40 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white"
              >
                Explore the work
              </ButtonLink>
              <a href="#contact" className="inline-flex items-center gap-2 text-body-medium text-text-white/80 transition-colors hover:text-[var(--hero-accent-soft)]">
                Book a shoot <RiArrowRightUpLine className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="collections" className="scroll-mt-8 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-6 border-b border-separator-border pb-9 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <p className="text-caption-1-semibold text-accent-700">What we photograph</p>
              <h2 className="mt-4 font-editorial text-display-3-regular text-text-primary sm:text-display-2-regular">
                Six ways to be remembered.
              </h2>
            </div>
            <p className="max-w-md text-body-regular leading-relaxed text-text-secondary md:justify-self-end">
              Choose a collection to see the full body of work. Every session is photographed and edited personally.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photoCategories.map((category, index) => {
              const cover = gallery.find((item) => item.id === collectionCovers[category])
                ?? gallery.find((item) => item.category === category);
              const count = photoGallery.filter((item) => item.category === category).length;
              if (!cover) return null;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => chooseCategory(category)}
                  aria-label={`View ${category} collection`}
                  className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-background-secondary-default text-start sm:aspect-[5/6]"
                >
                  <Image
                    src={cover.src}
                    alt={cover.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="collection-cover object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-editorial-ink/85 via-editorial-ink/10 to-transparent" />
                  <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-text-white">
                    <span>
                      <span className="block text-caption-1-semibold tracking-[0.16em] text-text-white/65">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-2 block font-editorial text-title-1-regular sm:text-title-2-regular">{category}</span>
                      <span className="mt-1 block text-caption-1-regular text-text-white/70">
                        {categoryBlurbs[category]}
                      </span>
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-text-white/40 bg-text-white/10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:bg-text-white/20">
                      <RiArrowRightUpLine className="size-4" aria-hidden />
                    </span>
                  </span>
                  <span className="absolute right-5 top-5 rounded-full bg-editorial-ink/45 px-3 py-1 text-caption-1-medium text-text-white backdrop-blur-sm">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="work" className="scroll-mt-8 bg-background-secondary-default px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col gap-8 border-b border-separator-border pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-caption-1-semibold text-accent-700">Selected photographs</p>
              <h2 className="mt-4 font-editorial text-display-3-regular text-text-primary sm:text-display-2-regular">
                A few things we have seen.
              </h2>
            </div>
            <p className="text-caption-1-medium text-text-secondary">
              {filteredGallery.length} {filteredGallery.length === 1 ? "photograph" : "photographs"}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter photographs">
            {galleryFilters.map((filter) => (
              <Button
                key={filter}
                variant={selectedCategory === filter ? "primary" : "secondary"}
                size="small"
                aria-pressed={selectedCategory === filter}
                onClick={() => chooseFilter(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>

          {siteError && <p role="status" className="mt-5 text-body-medium text-text-error-primary">{siteError}</p>}

          {visibleGallery.length ? (
            <div className="gallery-grid mt-10">
              {visibleGallery.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={cx("gallery-item group text-start", index % 5 === 1 && "gallery-item-tall")}
                  onClick={() => setLightbox({ items: filteredGallery, index })}
                  aria-label={`Open ${item.title}`}
                >
                  <span className="gallery-image relative block overflow-hidden rounded-2xl bg-background-primary-default">
                    <Image
                      src={item.src}
                      alt={item.title}
                      width={1100}
                      height={1400}
                      unoptimized
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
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

          {visibleCount < filteredGallery.length && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <Button variant="secondary" onClick={() => setVisibleCount((count) => count + INITIAL_VISIBLE)}>
                Show more photographs
              </Button>
              <p className="text-caption-1-regular text-text-tertiary">
                Showing {visibleGallery.length} of {filteredGallery.length}
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="art" className="scroll-mt-8 bg-editorial-ink px-5 py-20 text-text-white sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-8 border-b border-text-white/15 pb-10 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-caption-1-semibold tracking-[0.16em] text-accent-500">
                <RiPaletteLine className="size-4" aria-hidden /> Art by Alfie
              </p>
              <h2 className="mt-4 font-editorial text-display-3-regular sm:text-display-2-regular">
                Portraits, remixed in colour.
              </h2>
            </div>
            <p className="max-w-md text-body-regular leading-relaxed text-text-white/70 lg:justify-self-end">
              Original pop-art portraits created by Alfie — bold colour, graphic shapes and a little attitude. Commission a one-of-one piece from a photo you love, or order a print from the collection.
            </p>
          </div>

          {artworks.length ? (
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {artworks.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-text-white/5 text-start"
                  aria-label={`Open ${item.title}`}
                  onClick={() => setLightbox({ items: artworks, index })}
                >
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-editorial-ink/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute inset-x-4 bottom-4 translate-y-2 text-caption-1-medium text-text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href={getWhatsAppHref(`Hello ${settings.profile.name}, I’d like to commission an Art by Alfie portrait.`, settings.profile.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-text-white px-5 py-3 text-body-medium text-editorial-ink transition-colors hover:bg-text-white/85"
            >
              <RiSparklingLine className="size-4" aria-hidden /> Commission a portrait
            </a>
            <a href={settings.profile.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-body-medium text-text-white/80 transition-colors hover:text-text-white">
              <RiInstagramLine className="size-4" aria-hidden /> More art on Instagram
            </a>
          </div>
        </div>
      </section>

      <section id="studio" className="scroll-mt-8 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-20">
          <div className="studio-image-wrap relative min-h-[400px] overflow-hidden rounded-3xl sm:min-h-[600px]">
            <Image
              src={studioShot?.src ?? "/media/p-032.webp"}
              alt={studioShot ? `${studioShot.title} — a studio portrait from the Pix by Craft collection` : "A studio portrait from the Pix by Craft collection"}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="studio-photo object-cover"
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
              {settings.profile.name} is a small photography studio based in {settings.profile.location}. We make thoughtful pictures in good light, give the day room to unfold, and deliver finished work with the same care we bring to making it. The same eye shapes the pop-art portraits of Art by Alfie.
            </p>
            <div className="mt-10 grid gap-6 border-t border-border-button-default pt-7 sm:grid-cols-2">
              <div>
                <RiCameraLine className="size-5 text-accent-700" aria-hidden />
                <h3 className="mt-4 text-body-semibold text-text-primary">Made slowly, finished carefully</h3>
                <p className="mt-2 text-body-regular leading-relaxed text-text-secondary">Natural light and controlled studio light, with warm colour and photographs that feel like you.</p>
              </div>
              <div>
                <RiMapPinLine className="size-5 text-accent-700" aria-hidden />
                <h3 className="mt-4 text-body-semibold text-text-primary">At home in {settings.profile.location}</h3>
                <p className="mt-2 text-body-regular leading-relaxed text-text-secondary">Photographing across Kenya and wherever a story takes us.</p>
              </div>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
              <a href="#contact" className="inline-flex items-center gap-2 text-body-medium text-accent-700">
                Get to know the studio <RiArrowRightUpLine className="size-4" aria-hidden />
              </a>
              <a href="#art" className="inline-flex items-center gap-2 text-body-medium text-text-secondary transition-colors hover:text-text-primary">
                <RiPaletteLine className="size-4" aria-hidden /> See Art by Alfie
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="investment" className="scroll-mt-8 bg-background-secondary-default px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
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
              <article key={item.id} className={cx("package-row grid gap-5 border-b border-separator-border py-8 sm:py-10 lg:grid-cols-[1fr_0.8fr_0.55fr] lg:items-start", item.featured && "package-featured")}>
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
                  <a href={getWhatsAppHref(`Hello ${settings.profile.name}, I’d like to ask about ${item.name}.`, settings.profile.whatsappNumber)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-body-medium text-accent-700">
                    Ask about this <RiArrowRightUpLine className="size-4" aria-hidden />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-caption-1-regular text-text-tertiary">
            Art by Alfie commissions are quoted individually. Message the studio with the photo you would like reimagined.
          </p>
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
              Share a date, a place or a small idea taking shape. Send your enquiry to the studio directly on WhatsApp.
            </p>
            <div className="mt-9 flex flex-col gap-4 border-t border-separator-border pt-6">
              <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={getWhatsAppHref(`Hello ${settings.profile.name}, I’d like to ask about a photography session.`, settings.profile.whatsappNumber)} target="_blank" rel="noreferrer">
                <RiWhatsappFill className="size-5 text-accent-700" aria-hidden /> Message us on WhatsApp
              </a>
              <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href="tel:+254716919055">
                <RiPhoneLine className="size-5 text-accent-700" aria-hidden /> 0716 919 055
              </a>
              <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={`mailto:${settings.profile.contactEmail}`}>
                <RiMailLine className="size-5 text-accent-700" aria-hidden /> {settings.profile.contactEmail}
              </a>
              {settings.profile.instagramUrl && (
                <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={settings.profile.instagramUrl} target="_blank" rel="noreferrer">
                  <RiInstagramLine className="size-5 text-accent-700" aria-hidden /> Instagram · @pix_by_craft
                </a>
              )}
              {settings.profile.facebookUrl && (
                <a className="inline-flex items-center gap-3 text-body-medium text-text-primary" href={settings.profile.facebookUrl} target="_blank" rel="noreferrer">
                  <RiFacebookCircleFill className="size-5 text-accent-700" aria-hidden /> Facebook · Pix by Craft
                </a>
              )}
              <p className="inline-flex items-center gap-3 text-body-medium text-text-secondary">
                <RiMapPinLine className="size-5 text-accent-700" aria-hidden /> {settings.profile.location} · On location
              </p>
            </div>
          </div>
          <BookingForm packages={packages} addOns={addOns} settings={settings} />
        </div>
      </section>

      <footer className="border-t border-separator-border px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
            <div className="max-w-sm">
              <Wordmark studioName={settings.profile.name} />
              <p className="mt-5 text-body-regular leading-relaxed text-text-secondary">
                Photography for weddings, portraits and milestones. Original pop-art portraits under Art by Alfie.
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-x-12 gap-y-6 text-caption-1-regular text-text-secondary">
              <div className="flex flex-col gap-2">
                <p className="text-caption-1-semibold uppercase tracking-[0.16em] text-text-primary">Explore</p>
                <a href="#work" className="hover:text-text-primary">Selected work</a>
                <a href="#art" className="hover:text-text-primary">Art by Alfie</a>
                <a href="#investment" className="hover:text-text-primary">Investment</a>
                <a href="/admin" className="hover:text-text-primary">Studio admin</a>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-caption-1-semibold uppercase tracking-[0.16em] text-text-primary">Connect</p>
                <a href={`mailto:${settings.profile.contactEmail}`} className="hover:text-text-primary">{settings.profile.contactEmail}</a>
                <a href="tel:+254716919055" className="hover:text-text-primary">0716 919 055</a>
                <a href={settings.profile.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-text-primary">@pix_by_craft</a>
              </div>
              <div className="flex items-center gap-3">
                <a href={settings.profile.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex size-10 items-center justify-center rounded-full border border-border-button-default transition-colors hover:border-border-button-hover hover:text-text-primary">
                  <RiInstagramLine className="size-5" aria-hidden />
                </a>
                <a href={settings.profile.facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook" className="flex size-10 items-center justify-center rounded-full border border-border-button-default transition-colors hover:border-border-button-hover hover:text-text-primary">
                  <RiFacebookCircleFill className="size-5" aria-hidden />
                </a>
                <a href={getWhatsAppHref(`Hello ${settings.profile.name}, I’d like to enquire about a session.`, settings.profile.whatsappNumber)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex size-10 items-center justify-center rounded-full border border-border-button-default transition-colors hover:border-border-button-hover hover:text-text-primary">
                  <RiWhatsappFill className="size-5" aria-hidden />
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-separator-border pt-6 text-caption-1-regular text-text-tertiary sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {settings.profile.name}. Photographs and artwork by Alfie.</p>
            <p>Made in {settings.profile.location}.</p>
          </div>
        </div>
      </footer>

      <a
        href={getWhatsAppHref(`Hello ${settings.profile.name}, I’d like to enquire about a photography session.`, settings.profile.whatsappNumber)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Chat with ${settings.profile.name} on WhatsApp`}
        title="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-whatsapp text-text-white shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2 sm:bottom-7 sm:right-7"
      >
        <RiWhatsappFill className="size-6" aria-hidden />
      </a>
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          })}
          aria-label="Back to top"
          title="Back to top"
          className="fixed bottom-24 right-5 z-40 inline-flex size-12 items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-text-primary shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2 sm:bottom-28 sm:right-7"
        >
          <RiArrowUpLine className="size-5" aria-hidden />
        </button>
      )}
      {lightbox && (
        <ImageLightbox
          key={`${lightbox.items[0]?.id ?? "empty"}-${lightbox.index}`}
          items={lightbox.items}
          startIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </main>
  );
}

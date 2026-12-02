"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type MouseEvent } from "react";
import {
  RiArrowRightUpLine,
  RiBankLine,
  RiCalendarLine,
  RiEyeLine,
  RiEyeOffLine,
  RiImageAiLine,
  RiLogoutBoxRLine,
  RiPriceTag3Line,
  RiWhatsappFill,
} from "@remixicon/react";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/application/dashboard/dashboard-sidebar";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { FileUpload } from "@/components/base/file-upload/file-upload";
import { Input, type InputProps } from "@/components/base/input/input";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import { Pagination } from "@/components/base/pagination/pagination";
import { formatKes } from "@/lib/format";
import { getWhatsAppHref } from "@/lib/whatsapp";
import type {
  AddOn,
  Booking,
  BookingStatus,
  GalleryCategory,
  GalleryItem,
  StudioPackage,
  StudioSettings,
} from "@/lib/types";

type StudioView = "overview" | "gallery" | "packages" | "bookings";
type RequestFilter = "All requests" | "Session Booking" | "Print & Album Order";
type AdminSession = { authenticated: boolean; setupRequired: boolean };
type StudioData = {
  gallery: GalleryItem[];
  packages: StudioPackage[];
  addOns: AddOn[];
  bookings: Booking[];
  settings: StudioSettings | null;
};
type ApiResult<T> = T & { error?: string };

const categoryItems = [
  "Portraits",
  "Birthday Shoots",
  "Weddings",
  "Graduation",
  "Studio Shoots",
  "Outdoor Shoots",
  "Art by Alfie",
] as const;
const statusItems = ["New", "Confirmed", "Completed", "Cancelled"] as const;
const statusOptions = statusItems.map((status) => ({ id: status, label: status }));
const requestFilters: RequestFilter[] = ["All requests", "Session Booking", "Print & Album Order"];

function RevealableSecretInput({
  revealLabel,
  ...props
}: Omit<InputProps, "type" | "trailingAddon"> & { revealLabel: string }) {
  const [visible, setVisible] = useState(false);
  const EyeIcon = visible ? RiEyeOffLine : RiEyeLine;

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      trailingAddon={(
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? "Hide" : "Show"} ${revealLabel}`}
          aria-pressed={visible}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <EyeIcon className="size-5" aria-hidden="true" />
        </button>
      )}
    />
  );
}

const adminNavigation: DashboardNavItem[] = [
  { key: "overview", label: "Overview", icon: RiBankLine, href: "#overview" },
  { key: "gallery", label: "Photo gallery", icon: RiImageAiLine, href: "#gallery" },
  { key: "packages", label: "Packages & prices", icon: RiPriceTag3Line, href: "#packages" },
  { key: "bookings", label: "Bookings & orders", icon: RiCalendarLine, href: "#bookings" },
];

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const data = await response.json() as ApiResult<T>;
  if (!response.ok) throw new Error(data.error ?? `The request failed (${response.status}).`);
  return data;
}

function AdminAuth({ setupRequired, onAuthenticated }: { setupRequired: boolean; onAuthenticated: () => void }) {
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSubmitting(true);
    setFormError("");
    try {
      await apiRequest(
        setupRequired ? "/api/admin/setup" : "/api/admin/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: values.get("email"),
            password: values.get("password"),
            ...(setupRequired ? { setupCode: values.get("setupCode") } : {}),
          }),
        },
      );
      onAuthenticated();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The admin request failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background-full px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xl lg:grid-cols-[0.86fr_1.14fr]">
        <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-editorial-ink p-10 text-text-white lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full border border-text-white/50 font-editorial text-title-2-regular">P</span>
            <span className="text-title-3-semibold tracking-[0.16em]">PIX BY CRAFT</span>
          </div>
          <div className="relative z-10">
            <p className="text-caption-1-medium text-text-white/65">Kenya</p>
            <h1 className="mt-5 max-w-sm font-editorial text-display-3-regular leading-tight">
              A studio for photographs with feeling.
            </h1>
          </div>
          <p className="text-caption-1-regular text-text-white/60">Private studio workspace</p>
          <div className="auth-image absolute inset-0 opacity-35" aria-hidden="true" />
        </div>

        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
          <Link href="/" className="text-caption-1-medium text-text-secondary hover:text-text-primary">← Back to the portfolio</Link>
          <p className="mt-10 text-caption-1-semibold text-accent-700">
            {setupRequired ? "One-time setup" : "Studio administration"}
          </p>
          <h2 className="mt-3 font-editorial text-title-1-regular text-text-primary sm:text-display-3-regular">
            {setupRequired ? "Create your admin account." : "Welcome back."}
          </h2>
          <p className="mt-3 max-w-md text-body-regular leading-relaxed text-text-secondary">
            {setupRequired
              ? "Use the one-time setup code printed in the server terminal, then choose a secure studio password."
              : "Sign in to update photographs, package prices, bookings and print orders."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {setupRequired && (
              <RevealableSecretInput
                label="One-time setup code"
                name="setupCode"
                placeholder="Paste the code from the server terminal"
                autoComplete="one-time-code"
                isRequired
                revealLabel="setup code"
              />
            )}
            <Input label="Studio email" name="email" type="email" placeholder="pixbycraft@gmail.com" autoComplete="username" isRequired />
            <RevealableSecretInput
              label="Password"
              name="password"
              placeholder={setupRequired ? "At least 12 characters" : "Your password"}
              autoComplete={setupRequired ? "new-password" : "current-password"}
              minLength={setupRequired ? 12 : undefined}
              isRequired
              revealLabel="password"
            />
            {formError && <p role="alert" className="rounded-xl bg-background-tertiary-error px-4 py-3 text-body-medium text-text-error-primary">{formError}</p>}
            <Button type="submit" className="w-full" trailingIcon={RiArrowRightUpLine} disabled={submitting}>
              {submitting ? "Please wait…" : setupRequired ? "Create admin account" : "Sign in"}
            </Button>
          </form>

          {setupRequired && (
            <p className="mt-6 text-caption-1-regular leading-relaxed text-text-tertiary">
              The setup code is only available in the server terminal and can be used once.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const tone: Record<BookingStatus, string> = {
    New: "bg-accent-100 text-accent-800",
    Confirmed: "bg-background-secondary-default text-text-secondary",
    Completed: "bg-background-secondary-default text-text-secondary",
    Cancelled: "bg-status-rose-background text-status-rose-text",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-caption-1-semibold ${tone[status]}`}>{status}</span>;
}

function OverviewPanel({ data }: { data: StudioData }) {
  if (!data.settings) return null;
  const settings = data.settings;
  const cover = data.gallery.find((item) => item.featured) ?? data.gallery[0];
  const startingPrice = data.packages.length ? Math.min(...data.packages.map((item) => item.priceKes)) : null;
  return (
    <div className="space-y-5">
      <section className="relative isolate min-h-[330px] overflow-hidden rounded-3xl bg-editorial-ink text-text-white sm:min-h-[360px]">
        {cover && <Image src={cover.src} alt="" fill unoptimized sizes="(max-width: 900px) 100vw, 80vw" className="absolute inset-0 -z-20 object-cover opacity-45" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-editorial-ink via-editorial-ink/90 to-editorial-ink/25" />
        <div className="flex min-h-[330px] max-w-3xl flex-col justify-center p-6 sm:min-h-[360px] sm:p-10">
          <span className="w-fit rounded-full border border-text-white/25 bg-text-white/10 px-3 py-1 text-caption-1-medium text-text-white/85">Your site is live</span>
          <h2 className="mt-5 font-editorial text-display-3-regular leading-tight sm:text-display-2-regular">Your studio, in your hands.</h2>
          <p className="mt-3 max-w-xl text-body-regular leading-relaxed text-text-white/75">
            Update the photographs, packages, prices and public details clients see on your portfolio.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="#gallery" variant="secondary" trailingIcon={RiArrowRightUpLine}>Manage photographs</ButtonLink>
            <ButtonLink href="#packages" variant="secondary" className="border-text-white/35 bg-text-white/10 text-text-white hover:bg-text-white/20 hover:text-text-white">Edit prices</ButtonLink>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_0.9fr_1.2fr]">
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
          <RiImageAiLine className="size-5 text-foreground-icon-primary" aria-hidden />
          <p className="mt-6 text-body-medium text-text-secondary">Photographs on your portfolio</p>
          <p className="mt-1 text-display-4-medium text-text-primary tabular-nums">{data.gallery.length}</p>
          <ButtonLink href="#gallery" size="small" variant="secondary" className="mt-4">Browse photo library</ButtonLink>
        </section>
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
          <RiPriceTag3Line className="size-5 text-foreground-icon-primary" aria-hidden />
          <p className="mt-6 text-body-medium text-text-secondary">Packages available</p>
          <p className="mt-1 text-display-4-medium text-text-primary tabular-nums">{data.packages.length}</p>
          <p className="mt-1 text-caption-1-regular text-text-tertiary">{startingPrice === null ? "Add a package to show prices" : `Starting at ${formatKes(startingPrice)}`}</p>
          <ButtonLink href="#packages" size="small" variant="secondary" className="mt-4">Manage packages</ButtonLink>
        </section>
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
          <div className="flex items-center gap-2 text-text-primary">
            <RiWhatsappFill className="size-5 text-status-lime-text" aria-hidden />
            <h3 className="text-body-medium">New requests go to WhatsApp</h3>
          </div>
          <p className="mt-3 max-w-lg text-body-regular leading-relaxed text-text-secondary">
            Website bookings and print orders open a prepared WhatsApp message. They do not appear as saved requests in this dashboard.
          </p>
          <p className="mt-3 text-caption-1-medium text-text-primary">Studio number <bdi dir="ltr">+{settings.profile.whatsappNumber}</bdi></p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-caption-1-medium">
            <span className={settings.bookingAvailability.sessionBookings ? "text-status-lime-text" : "text-text-tertiary"}>Sessions {settings.bookingAvailability.sessionBookings ? "open" : "paused"}</span>
            <span className={settings.bookingAvailability.printOrders ? "text-status-lime-text" : "text-text-tertiary"}>Prints {settings.bookingAvailability.printOrders ? "open" : "paused"}</span>
          </div>
          <a className="mt-4 inline-flex text-body-medium text-accent-700 hover:underline" href={getWhatsAppHref("Hello, I would like to ask about a photography session.", settings.profile.whatsappNumber)} target="_blank" rel="noreferrer">Preview the WhatsApp enquiry</a>
        </section>
      </div>
    </div>
  );
}

type GalleryDraft = {
  title: string;
  category: GalleryCategory;
  location: string;
  camera: string;
  lens: string;
  src: string;
  featured: boolean;
};

const emptyGalleryDraft: GalleryDraft = {
  title: "",
  category: "Portraits",
  location: "Kenya",
  camera: "Natural light",
  lens: "Full-resolution gallery",
  src: "",
  featured: false,
};

function GalleryPanel({
  gallery,
  reload,
  notify,
}: {
  gallery: GalleryItem[];
  reload: () => Promise<void>;
  notify: (message: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<GalleryDraft>(emptyGalleryDraft);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<GalleryCategory | "All collections">("All collections");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const filteredGallery = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return gallery.filter((item) => {
      const matchesCategory = categoryFilter === "All collections" || item.category === categoryFilter;
      const matchesSearch = !query || `${item.title} ${item.category} ${item.location}`.toLocaleLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, gallery, search]);
  const pageCount = Math.max(1, Math.ceil(filteredGallery.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleGallery = filteredGallery.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function edit(item: GalleryItem) {
    setEditingId(item.id);
    setDraft({
      title: item.title,
      category: item.category,
      location: item.location,
      camera: item.camera,
      lens: item.lens,
      src: item.src,
      featured: item.featured,
    });
    document.getElementById("gallery-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function reset() {
    setEditingId(null);
    setDraft(emptyGalleryDraft);
  }

  async function uploadImage(file: File) {
    const formData = new FormData();
    formData.set("file", file);
    try {
      const result = await apiRequest<{ src: string }>("/api/admin/upload", { method: "POST", body: formData });
      setDraft((current) => ({ ...current, src: result.src }));
      notify(`Uploaded ${file.name}. Save the photograph to publish it.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The image could not be uploaded.", true);
    }
  }

  async function savePhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const method = editingId ? "PATCH" : "POST";
      const endpoint = editingId ? `/api/admin/gallery/${encodeURIComponent(editingId)}` : "/api/admin/gallery";
      await apiRequest(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
      await reload();
      setPage(1);
      notify(editingId ? "Photograph details updated." : "Photograph published to the portfolio.");
      reset();
    } catch (error) {
      notify(error instanceof Error ? error.message : "The photograph could not be saved.", true);
    } finally {
      setSaving(false);
    }
  }

  async function deletePhoto(item: GalleryItem) {
    if (!window.confirm(`Remove “${item.title}” from the portfolio?`)) return;
    try {
      await apiRequest(`/api/admin/gallery/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      await reload();
      setPage(1);
      if (editingId === item.id) reset();
      notify("Photograph removed from the portfolio.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The photograph could not be removed.", true);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <section id="gallery-editor" className="scroll-mt-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-7">
        <p className="text-caption-1-medium text-text-secondary">{editingId ? "Update a photograph" : "Add to the collection"}</p>
        <h3 className="mt-2 text-title-2-semibold text-text-primary">{editingId ? "Edit image details" : "Publish a photograph"}</h3>
        <form className="mt-6 space-y-5" onSubmit={savePhoto}>
          <Input label="Photograph title" value={draft.title} onChange={(title) => setDraft((current) => ({ ...current, title }))} isRequired />
          <Select
            label="Collection"
            selectedKey={draft.category}
            onSelectionChange={(key) => key && setDraft((current) => ({ ...current, category: String(key) as GalleryCategory }))}
            items={categoryItems.map((category) => ({ id: category, label: category }))}
            className="w-full"
            variant="comfortable"
          >
            {categoryItems.map((category) => <SelectItem key={category} id={category}>{category}</SelectItem>)}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Location" value={draft.location} onChange={(location) => setDraft((current) => ({ ...current, location }))} />
            <Input label="Camera" value={draft.camera} onChange={(camera) => setDraft((current) => ({ ...current, camera }))} />
          </div>
          <Input label="Lens and settings" value={draft.lens} onChange={(lens) => setDraft((current) => ({ ...current, lens }))} />
          <Input
            label="Image URL"
            type="url"
            inputDir="ltr"
            placeholder="https://…"
            value={draft.src.startsWith("/uploads/") ? "" : draft.src}
            onChange={(src) => setDraft((current) => ({ ...current, src }))}
            hint="Use a secure HTTPS link, or upload an image below."
          />
          <div>
            <p className="mb-2 text-body-medium text-text-primary">Upload a replacement or new image</p>
            <FileUpload
              allowedExtensions={["jpg", "jpeg", "png", "webp", "avif"]}
              maxBytes={4 * 1024 * 1024}
              onUploadComplete={uploadImage}
            />
            {draft.src && (
              <p className="mt-2 truncate text-caption-1-regular text-text-secondary" title={draft.src}>
                Current image: {draft.src.split("/").pop()}
              </p>
            )}
          </div>
          <Checkbox
            isSelected={draft.featured}
            onChange={(featured) => setDraft((current) => ({ ...current, featured }))}
          >
            Feature this photograph in the home-page slideshow
          </Checkbox>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="submit" disabled={saving || !draft.src}>{saving ? "Saving…" : editingId ? "Save changes" : "Publish photograph"}</Button>
            {editingId && <Button variant="secondary" onClick={reset}>Cancel</Button>}
          </div>
        </form>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
          <div>
            <p className="text-caption-1-medium text-text-secondary">The public portfolio</p>
            <h3 className="mt-2 text-title-2-semibold text-text-primary">Photo library</h3>
            <p className="mt-1 text-body-regular text-text-secondary">Showing {filteredGallery.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredGallery.length)} of {filteredGallery.length} matching · {gallery.length} published</p>
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-[minmax(220px,1fr)_220px] xl:max-w-[540px]">
            <Input label="Search photographs" type="search" value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Title, collection, location…" />
            <Select
              label="Collection"
              selectedKey={categoryFilter}
              onSelectionChange={(key) => { if (key) { setCategoryFilter(String(key) as typeof categoryFilter); setPage(1); } }}
              items={[{ id: "All collections", label: "All collections" }, ...categoryItems.map((category) => ({ id: category, label: category }))]}
              className="w-full"
              variant="comfortable"
            >
              <SelectItem id="All collections">All collections</SelectItem>
              {categoryItems.map((category) => <SelectItem key={category} id={category}>{category}</SelectItem>)}
            </Select>
          </div>
        </div>
        {visibleGallery.length ? (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleGallery.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
                <div className="relative aspect-[4/3] bg-background-secondary-default">
                  <Image src={item.src} alt={item.title} fill unoptimized sizes="(max-width: 700px) 100vw, 35vw" className="object-cover" />
                  {item.featured && <span className="absolute left-3 top-3 rounded-full bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-accent-800">Home page</span>}
                </div>
                <div className="p-4">
                  <p className="text-caption-1-medium text-text-secondary">{item.category} · {item.location || "No location"}</p>
                  <h4 className="mt-1 text-body-medium text-text-primary">{item.title}</h4>
                  <div className="mt-4 flex gap-2">
                    <Button size="small" variant="secondary" onClick={() => edit(item)}>Edit image</Button>
                    <Button size="small" variant="danger" onClick={() => void deletePhoto(item)}>Remove</Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-background-secondary-default px-5 py-10 text-center text-body-regular text-text-secondary">{gallery.length ? "No photographs match this search. Try another title or collection." : "No photographs yet. Add the first image using the form."}</p>
        )}
        <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} className="mt-5" aria-label="Photo library pages" />
      </section>
    </div>
  );
}

function PackagesPanel({
  packages,
  setPackages,
  draftPackages,
  setDraftPackages,
  addOns,
  setAddOns,
  draftAddOns,
  setDraftAddOns,
  notify,
}: {
  packages: StudioPackage[];
  setPackages: (packages: StudioPackage[]) => void;
  draftPackages: StudioPackage[];
  setDraftPackages: (packages: StudioPackage[]) => void;
  addOns: AddOn[];
  setAddOns: (addOns: AddOn[]) => void;
  draftAddOns: AddOn[];
  setDraftAddOns: (addOns: AddOn[]) => void;
  notify: (message: string, isError?: boolean) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [savingAddOns, setSavingAddOns] = useState(false);
  const hasChanges = JSON.stringify(draftPackages) !== JSON.stringify(packages);
  const addOnsChanged = JSON.stringify(draftAddOns) !== JSON.stringify(addOns);

  function updatePackage(id: string, update: Partial<StudioPackage>) {
    setDraftPackages(draftPackages.map((item) => item.id === id ? { ...item, ...update } : item));
  }

  function addPackage() {
    setDraftPackages([...draftPackages, {
      id: `pkg-custom-${crypto.randomUUID()}`,
      name: "New package",
      unit: "per session",
      description: "",
      priceKes: 0,
      featured: false,
      features: [],
    }]);
  }

  function addExtra() {
    setDraftAddOns([...draftAddOns, { id: `extra-custom-${crypto.randomUUID()}`, name: "New extra", priceKes: 0 }]);
  }

  async function savePackages() {
    setSaving(true);
    try {
      await apiRequest("/api/admin/packages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packages: draftPackages }),
      });
      setPackages(draftPackages);
      notify("Package details and KES prices saved.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Package prices could not be saved.", true);
    } finally {
      setSaving(false);
    }
  }

  async function saveAddOns() {
    setSavingAddOns(true);
    try {
      await apiRequest("/api/admin/add-ons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addOns: draftAddOns }),
      });
      setAddOns(draftAddOns);
      notify("Optional extras and prices saved.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Optional extras could not be saved.", true);
    } finally {
      setSavingAddOns(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-caption-1-medium text-text-secondary">What clients can book from the portfolio</p>
          <h3 className="mt-2 text-title-2-semibold text-text-primary">Packages and prices</h3>
          <p className="mt-1 text-body-regular text-text-secondary">{draftPackages.length} packages · Prices shown in KES</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={addPackage}>Add package</Button>
          <Button onClick={() => void savePackages()} disabled={saving || !hasChanges}>{saving ? "Saving…" : hasChanges ? "Save changes" : "All changes saved"}</Button>
        </div>
      </div>
      {hasChanges && <p role="status" className="text-caption-1-medium text-accent-700">You have unsaved package changes.</p>}
      {draftPackages.length ? <div className="grid gap-5 xl:grid-cols-3">
        {draftPackages.map((item) => (
          <article key={item.id} className="space-y-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-caption-1-medium text-text-secondary">{item.id.startsWith("pkg-custom-") ? "New package" : "Portfolio package"}</p>
              <Button size="small" variant="ghost" onClick={() => setDraftPackages(draftPackages.filter((entry) => entry.id !== item.id))}>Remove</Button>
            </div>
            <Input label="Package name" value={item.name} onChange={(name) => updatePackage(item.id, { name })} />
            <Input label="Price (KES)" type="number" min={0} step={1000} value={String(item.priceKes)} onChange={(value) => updatePackage(item.id, { priceKes: Number(value) || 0 })} />
            <Input label="Billing unit" value={item.unit} onChange={(unit) => updatePackage(item.id, { unit })} />
            <Textarea label="Short description" rows={3} maxLength={240} value={item.description} onChange={(description) => updatePackage(item.id, { description })} />
            <Textarea
              label="What's included (one per line)"
              rows={5}
              maxLength={1600}
              value={item.features.join("\n")}
              onChange={(value) => updatePackage(item.id, { features: value.split("\n").slice(0, 12) })}
            />
            <Checkbox isSelected={item.featured} onChange={(featured) => updatePackage(item.id, { featured })}>
              Highlight as the most popular package
            </Checkbox>
          </article>
        ))}
      </div> : <p className="rounded-2xl border border-border-button-default bg-background-primary-default px-5 py-10 text-center text-body-regular text-text-secondary">No packages yet. Add one when you are ready to take bookings.</p>}

      <section className="space-y-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-caption-1-medium text-text-secondary">Shown as optional choices on the enquiry form</p>
            <h3 className="mt-1 text-title-3-semibold text-text-primary">Session and print extras</h3>
            <p className="mt-1 text-body-regular text-text-secondary">{draftAddOns.length} extras · Prices shown in KES</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={addExtra}>Add extra</Button>
            <Button onClick={() => void saveAddOns()} disabled={savingAddOns || !addOnsChanged}>{savingAddOns ? "Saving…" : addOnsChanged ? "Save extras" : "Extras saved"}</Button>
          </div>
        </div>
        {draftAddOns.length ? <div className="space-y-3">
          {draftAddOns.map((item) => (
            <div key={item.id} className="grid items-end gap-3 rounded-2xl bg-background-secondary-default p-4 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
              <Input label="Extra name" value={item.name} maxLength={80} onChange={(name) => setDraftAddOns(draftAddOns.map((extra) => extra.id === item.id ? { ...extra, name } : extra))} />
              <Input label="Price (KES)" type="number" min={0} step={500} value={String(item.priceKes)} onChange={(value) => setDraftAddOns(draftAddOns.map((extra) => extra.id === item.id ? { ...extra, priceKes: Number(value) || 0 } : extra))} />
              <Button size="small" variant="ghost" onClick={() => setDraftAddOns(draftAddOns.filter((extra) => extra.id !== item.id))}>Remove</Button>
            </div>
          ))}
        </div> : <p className="rounded-2xl bg-background-secondary-default px-5 py-8 text-center text-body-regular text-text-secondary">No optional extras. Add one when you are ready to offer prints or other add-ons.</p>}
        {addOnsChanged && <p role="status" className="text-caption-1-medium text-accent-700">You have unsaved extra changes.</p>}
      </section>
    </div>
  );
}

function BookingsPanel({
  bookings,
  setBookings,
  notify,
}: {
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
  notify: (message: string, isError?: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "All statuses">("All statuses");
  const [requestFilter, setRequestFilter] = useState<RequestFilter>("All requests");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = statusFilter === "All statuses" || booking.status === statusFilter;
      const matchesType = requestFilter === "All requests" || booking.requestType === requestFilter;
      const matchesQuery = !query || [
        booking.clientName,
        booking.clientEmail,
        booking.packageName,
        booking.category,
        booking.notes,
      ].join(" ").toLowerCase().includes(query);
      return matchesStatus && matchesType && matchesQuery;
    });
  }, [bookings, requestFilter, search, statusFilter]);

  async function updateStatus(booking: Booking, status: BookingStatus) {
    if (booking.status === status) return;
    setUpdatingId(booking.id);
    try {
      await apiRequest(`/api/admin/bookings/${encodeURIComponent(booking.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setBookings(bookings.map((item) => item.id === booking.id ? { ...item, status } : item));
      notify(`Request marked ${status.toLowerCase()}.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The request status could not be updated.", true);
    } finally {
      setUpdatingId(null);
    }
  }

  function exportCsv() {
    if (!filteredBookings.length) {
      notify("There are no matching requests to export.", true);
      return;
    }
    const columns: Array<keyof Booking> = ["id", "requestType", "category", "clientName", "clientEmail", "eventDate", "packageName", "totalKes", "status", "notes"];
    const quote = (value: unknown) => `"${String(value ?? "").replaceAll("\"", "\"\"")}"`;
    const csv = [
      columns.join(","),
      ...filteredBookings.map((booking) => columns.map((column) =>
        quote(column === "totalKes" ? booking.totalKes : booking[column]),
      ).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `alfie-studio-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Filtered requests exported.");
  }

  return (
    <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-separator-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-caption-1-medium text-text-secondary">Client enquiries</p>
          <h3 className="mt-2 text-title-2-semibold text-text-primary">Bookings & print orders</h3>
          <p className="mt-1 text-body-regular text-text-secondary">{filteredBookings.length} of {bookings.length} requests</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>Export visible requests</Button>
      </div>
      <div className="grid gap-4 py-5 md:grid-cols-[1fr_auto_auto]">
        <Input label="Search clients and notes" type="search" value={search} onChange={setSearch} placeholder="Name, email, package…" />
        <Select
          label="Request type"
          selectedKey={requestFilter}
          onSelectionChange={(key) => key && setRequestFilter(String(key) as RequestFilter)}
          items={requestFilters.map((filter) => ({ id: filter, label: filter === "All requests" ? "All requests" : filter === "Session Booking" ? "Bookings" : "Print orders" }))}
          variant="comfortable"
          className="md:min-w-[180px]"
        >
          {requestFilters.map((filter) => (
            <SelectItem key={filter} id={filter}>
              {filter === "All requests" ? "All requests" : filter === "Session Booking" ? "Bookings" : "Print orders"}
            </SelectItem>
          ))}
        </Select>
        <Select
          label="Status"
          selectedKey={statusFilter}
          onSelectionChange={(key) => key && setStatusFilter(String(key) as typeof statusFilter)}
          items={[{ id: "All statuses", label: "All statuses" }, ...statusOptions]}
          variant="comfortable"
          className="md:min-w-[160px]"
        >
          {[{ id: "All statuses", label: "All statuses" }, ...statusOptions].map((item) => (
            <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>
          ))}
        </Select>
      </div>
      <Table aria-label="Client bookings and orders" size="sm" containerClassName="rounded-2xl border border-border-button-default">
        <TableHeader>
          <TableColumn id="client" isRowHeader>Client</TableColumn>
          <TableColumn id="request">Request</TableColumn>
          <TableColumn id="package">Package and notes</TableColumn>
          <TableColumn id="total">Total</TableColumn>
          <TableColumn id="status">Status</TableColumn>
        </TableHeader>
        <TableBody
          items={filteredBookings}
          renderEmptyState={() => <div className="p-10 text-center text-body-regular text-text-secondary">No matching saved requests. New website enquiries open in WhatsApp.</div>}
        >
          {filteredBookings.map((booking) => (
            <TableRow id={booking.id} key={booking.id}>
              <TableCell>
                <span className="block text-body-medium text-text-primary">{booking.clientName}</span>
                <a className="mt-1 block text-caption-1-regular text-text-secondary hover:text-accent-700" href={`mailto:${booking.clientEmail}`}>{booking.clientEmail}</a>
              </TableCell>
              <TableCell>
                <span className="block text-body-medium text-text-primary">{booking.requestType === "Session Booking" ? "Session" : "Print order"}</span>
                <span className="mt-1 block text-caption-1-regular text-text-secondary">{booking.category} · {booking.eventDate}</span>
              </TableCell>
              <TableCell>
                <span className="block max-w-[280px] truncate text-body-medium text-text-primary">{booking.packageName}</span>
                <span className="mt-1 block max-w-[280px] truncate text-caption-1-regular text-text-secondary" title={booking.notes}>{booking.notes}</span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap text-body-medium text-text-primary">{formatKes(booking.totalKes)}</span>
              </TableCell>
              <TableCell>
                <Select
                  aria-label={`Update status for ${booking.clientName}`}
                  selectedKey={booking.status}
                  onSelectionChange={(key) => key && void updateStatus(booking, String(key) as BookingStatus)}
                  items={statusOptions}
                  size="sm"
                  className="min-w-[125px]"
                >
                  {statusOptions.map((item) => <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>)}
                </Select>
                {updatingId === booking.id && <span className="mt-1 block text-caption-1-regular text-text-tertiary">Saving…</span>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

function pageTitle(view: StudioView) {
  return ({
    overview: "Studio overview",
    gallery: "Photo gallery",
    packages: "Packages & prices",
    bookings: "Bookings & orders",
  })[view];
}

export function AdminApp() {
  const [authState, setAuthState] = useState<"loading" | "setup" | "login" | "dashboard">("loading");
  const [data, setData] = useState<StudioData>({ gallery: [], packages: [], addOns: [], bookings: [], settings: null });
  const [packageDraft, setPackageDraft] = useState<StudioPackage[]>([]);
  const [addOnDraft, setAddOnDraft] = useState<AddOn[]>([]);
  const [activeView, setActiveView] = useState<StudioView>("overview");
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const notify = useCallback((message: string, error = false) => {
    setNotice({ message, error });
  }, []);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [galleryResult, packageResult, addOnResult, bookingResult, settingsResult] = await Promise.all([
        apiRequest<{ gallery: GalleryItem[] }>("/api/admin/gallery"),
        apiRequest<{ packages: StudioPackage[] }>("/api/admin/packages"),
        apiRequest<{ addOns: AddOn[] }>("/api/admin/add-ons"),
        apiRequest<{ bookings: Booking[] }>("/api/admin/bookings"),
        apiRequest<{ settings: StudioSettings }>("/api/admin/settings"),
      ]);
      setData({
        gallery: galleryResult.gallery,
        packages: packageResult.packages,
        addOns: addOnResult.addOns,
        bookings: bookingResult.bookings,
        settings: settingsResult.settings,
      });
      setPackageDraft(packageResult.packages);
      setAddOnDraft(addOnResult.addOns);
    } catch (error) {
      notify(error instanceof Error ? error.message : "The studio dashboard could not be loaded.", true);
      if (error instanceof Error && error.message.includes("Sign in")) setAuthState("login");
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiRequest<AdminSession>("/api/admin/session")
      .then(async (session) => {
        if (!active) return;
        if (session.authenticated) {
          setAuthState("dashboard");
          await loadData();
        } else {
          setAuthState(session.setupRequired ? "setup" : "login");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAuthState("login");
        notify(error instanceof Error ? error.message : "The admin service could not be reached.", true);
      });
    return () => {
      active = false;
    };
  }, [loadData, notify]);

  useEffect(() => {
    function updateViewFromHash() {
      const hash = window.location.hash.slice(1);
      if (["overview", "gallery", "packages", "bookings"].includes(hash)) setActiveView(hash as StudioView);
    }
    updateViewFromHash();
    window.addEventListener("hashchange", updateViewFromHash);
    return () => window.removeEventListener("hashchange", updateViewFromHash);
  }, []);

  function onNavigationClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>("a[href^='#']");
    const hash = link?.getAttribute("href")?.slice(1);
    if (hash && ["overview", "gallery", "packages", "bookings"].includes(hash)) setActiveView(hash as StudioView);
  }

  async function signOut() {
    try {
      await apiRequest("/api/admin/session", { method: "DELETE" });
      setAuthState("login");
      setData({ gallery: [], packages: [], addOns: [], bookings: [], settings: null });
      setPackageDraft([]);
      setAddOnDraft([]);
      notify("You have signed out of the studio.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The studio session could not be closed.", true);
    }
  }

  if (authState === "loading") {
    return <main className="flex min-h-screen items-center justify-center bg-background-full text-body-medium text-text-secondary">Opening the studio workspace…</main>;
  }
  if (authState === "setup" || authState === "login") {
    return <AdminAuth setupRequired={authState === "setup"} onAuthenticated={() => { setAuthState("dashboard"); void loadData(); }} />;
  }

  return (
    <div className="min-h-screen bg-background-full" onClick={onNavigationClick}>
      <div className="mx-auto flex max-w-[1760px] gap-5 p-3 sm:p-5">
        <DashboardSidebar
          fluid
          flat
          showThemeToggle={false}
          selected={activeView}
          items={adminNavigation}
          studioSettings
          onStudioNavigate={(href) => {
            window.location.hash = href;
          }}
          className="sticky top-5 hidden h-[calc(100vh-40px)] shrink-0 self-start lg:flex"
        />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-button-default bg-background-primary-default px-5 py-4 sm:px-7">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex size-10 items-center justify-center rounded-full bg-accent-100 font-editorial text-title-2-regular text-accent-800 lg:hidden" aria-label="Pix by Craft home">P</Link>
              <div>
                <p className="text-caption-1-regular text-text-secondary">Pix by Craft · Kenya</p>
                <h1 className="mt-1 text-title-3-semibold text-text-primary">{pageTitle(activeView)}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {loadingData && <span className="hidden text-caption-1-regular text-text-tertiary sm:inline">Refreshing studio data…</span>}
              <ButtonLink href="/" variant="secondary" size="small" trailingIcon={RiArrowRightUpLine}>View portfolio</ButtonLink>
              <Button variant="secondary" size="small" leadingIcon={RiLogoutBoxRLine} onClick={() => void signOut()} className="hidden sm:inline-flex">Sign out</Button>
            </div>
          </header>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Studio sections">
            {adminNavigation.map((item) => (
              <a
                key={item.key}
                href={item.href}
                aria-current={activeView === item.key ? "page" : undefined}
                className={`shrink-0 rounded-full px-4 py-2.5 text-body-medium ${activeView === item.key ? "bg-accent-600 text-text-white" : "bg-background-primary-default text-text-secondary"}`}
              >
                {item.label}
              </a>
            ))}
            <Button variant="secondary" size="small" onClick={() => void signOut()}>Sign out</Button>
          </nav>

          {notice && (
            <div role={notice.error ? "alert" : "status"} className={`mt-4 flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-body-medium ${notice.error ? "border-status-rose-background bg-status-rose-background text-status-rose-text" : "border-border-button-default bg-background-primary-default text-text-primary"}`}>
              <span>{notice.message}</span>
              <Button size="small" variant="ghost" onClick={() => setNotice(null)}>Dismiss</Button>
            </div>
          )}

          <main className="mt-5">
            {activeView === "overview" && <OverviewPanel data={data} />}
            {activeView === "gallery" && <GalleryPanel gallery={data.gallery} reload={loadData} notify={notify} />}
            {activeView === "packages" && <PackagesPanel packages={data.packages} draftPackages={packageDraft} setDraftPackages={setPackageDraft} setPackages={(packages) => setData((current) => ({ ...current, packages }))} addOns={data.addOns} draftAddOns={addOnDraft} setDraftAddOns={setAddOnDraft} setAddOns={(addOns) => setData((current) => ({ ...current, addOns }))} notify={notify} />}
            {activeView === "bookings" && <BookingsPanel bookings={data.bookings} setBookings={(bookings) => setData((current) => ({ ...current, bookings }))} notify={notify} />}
          </main>
          <footer className="px-2 py-6 text-caption-1-regular text-text-tertiary">Studio workspace · Prices shown in KES</footer>
        </div>
      </div>
    </div>
  );
}

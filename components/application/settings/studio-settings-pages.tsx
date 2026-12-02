"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import type { StudioSettings } from "@/lib/types";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";

export type StudioSettingsPanelPage = "studio-profile" | "booking-availability" | "appearance";

type SettingsResponse = {
  settings?: StudioSettings;
  error?: string;
};

async function requestSettings(init?: RequestInit) {
  const response = await fetch("/api/admin/settings", {
    cache: "no-store",
    ...init,
  });
  const result = await response.json() as SettingsResponse;
  if (!response.ok || !result.settings) {
    throw new Error(result.error ?? "Studio settings could not be loaded.");
  }
  return result.settings;
}

export function StudioSettingsPageContent({
  page,
  onSaved,
}: {
  page: StudioSettingsPanelPage;
  onSaved: () => void;
}) {
  const [settings, setSettings] = useState<StudioSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (page === "appearance") return;
    const controller = new AbortController();
    requestSettings({ signal: controller.signal })
      .then(setSettings)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setErrorMessage(error instanceof Error ? error.message : "Studio settings could not be loaded.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [page]);

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setErrorMessage("");
    try {
      const saved = await requestSettings({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      setSettings(saved);
      onSaved();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Studio settings could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (page === "appearance") {
    return (
      <div className="flex w-full flex-col gap-3">
        <SettingsSectionLabel>Studio appearance</SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow
            label="Admin color theme"
            description="Choose light or dark mode for this browser."
          >
            <ThemeToggle appearance="segmented" size="small" />
          </SettingsRow>
        </SettingsCard>
        <p className="px-3 text-body-2-regular text-text-secondary">
          The studio palette remains black, white, and red in either mode.
        </p>
      </div>
    );
  }

  if (loading) {
    return <p className="text-body-regular text-text-secondary">Loading studio settings…</p>;
  }

  if (!settings) {
    return <p role="alert" className="text-body-medium text-text-error-primary">{errorMessage}</p>;
  }

  const updateProfile = (key: keyof StudioSettings["profile"], value: string) => {
    setSettings((current) => {
      if (!current) return current;
      return { ...current, profile: { ...current.profile, [key]: value } };
    });
  };
  const updateAvailability = (
    key: keyof StudioSettings["bookingAvailability"],
    value: boolean,
  ) => {
    setSettings((current) => {
      if (!current) return current;
      return { ...current, bookingAvailability: { ...current.bookingAvailability, [key]: value } };
    });
  };

  return (
    <form onSubmit={saveSettings} className="flex w-full flex-col gap-5">
      {page === "studio-profile" ? (
        <>
          <p className="text-body-2-regular text-text-secondary">
            These details appear on the public portfolio and enquiry page.
          </p>
          <Input
            label="Studio name"
            value={settings.profile.name}
            onChange={(value) => updateProfile("name", value)}
            maxLength={80}
            isRequired
          />
          <Input
            label="Public enquiry email"
            type="email"
            value={settings.profile.contactEmail}
            onChange={(value) => updateProfile("contactEmail", value)}
            maxLength={254}
            isRequired
          />
          <Input
            label="WhatsApp number (with country code)"
            type="tel"
            value={settings.profile.whatsappNumber}
            onChange={(value) => updateProfile("whatsappNumber", value)}
            placeholder="254716919055"
            maxLength={24}
            isRequired
          />
          <Input
            label="Studio location"
            value={settings.profile.location}
            onChange={(value) => updateProfile("location", value)}
            maxLength={120}
          />
          <Input
            label="Instagram profile URL"
            type="url"
            value={settings.profile.instagramUrl}
            onChange={(value) => updateProfile("instagramUrl", value)}
            placeholder="https://instagram.com/yourstudio"
            maxLength={300}
          />
          <Input
            label="Facebook profile URL"
            type="url"
            value={settings.profile.facebookUrl ?? ""}
            onChange={(value) => updateProfile("facebookUrl", value)}
            placeholder="https://facebook.com/yourstudio"
            maxLength={300}
          />
          <div className="border-t border-separator-border pt-5">
            <h3 className="text-body-medium text-text-primary">Homepage introduction</h3>
            <p className="mt-1 text-body-2-regular text-text-secondary">
              Change the main headline and introduction shown over the first portfolio image.
            </p>
          </div>
          <Input
            label="Homepage headline"
            value={settings.profile.homepageHeadline ?? "Photographs that keep the feeling."}
            onChange={(value) => updateProfile("homepageHeadline", value)}
            maxLength={100}
            isRequired
          />
          <Textarea
            label="Homepage introduction"
            value={settings.profile.homepageIntroduction ?? "Weddings, portraits, birthdays and graduations — with pop-art portraits under Art by Alfie."}
            onChange={(value) => updateProfile("homepageIntroduction", value)}
            maxLength={280}
            rows={3}
            isRequired
          />
        </>
      ) : (
        <>
          <p className="text-body-2-regular text-text-secondary">
            Closed request types are hidden on the public form and rejected by the booking service.
          </p>
          <SettingsCard>
            <SettingsRow
              label="Session bookings"
              description="Accept new photography session enquiries."
            >
              <Switch
                aria-label="Accept session bookings"
                isSelected={settings.bookingAvailability.sessionBookings}
                onChange={(value) => updateAvailability("sessionBookings", value)}
              />
            </SettingsRow>
            <SettingsRow
              label="Print orders"
              description="Accept new print and album orders."
            >
              <Switch
                aria-label="Accept print orders"
                isSelected={settings.bookingAvailability.printOrders}
                onChange={(value) => updateAvailability("printOrders", value)}
              />
            </SettingsRow>
          </SettingsCard>
        </>
      )}
      {errorMessage && <p role="alert" className="text-body-medium text-text-error-primary">{errorMessage}</p>}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

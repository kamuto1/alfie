import galleryData from "./gallery-data.json";
import type { AddOn, GalleryItem, StudioPackage, StudioSettings } from "./types";

export const seedGallery = galleryData as unknown as GalleryItem[];

export const seedPackages: StudioPackage[] = [
  {
    id: "pkg-portrait",
    name: "The Portrait Session",
    unit: "studio or on location",
    description: "Relaxed, timeless portraits for individuals, couples and creatives who want to feel like themselves.",
    priceKes: 12_000,
    featured: false,
    features: [
      "Up to 90 minutes with the photographer",
      "20+ edited, high-resolution photographs",
      "Private online gallery within five days",
      "Up to two outfit changes",
    ],
  },
  {
    id: "pkg-birthday",
    name: "Birthday Shoot",
    unit: "styled studio session",
    description: "Milestone birthdays deserve more than a phone photo. Bring the cake, the outfits and the energy.",
    priceKes: 15_000,
    featured: false,
    features: [
      "Styled studio set and lighting",
      "Cake-smash or milestone portraits",
      "30+ edited photographs",
      "Print-ready and social-ready files",
    ],
  },
  {
    id: "pkg-wedding",
    name: "The Wedding Story",
    unit: "full day",
    description: "A calm, documentary record of the day — from the quiet preparations to the last dance.",
    priceKes: 95_000,
    featured: true,
    features: [
      "Up to 10 hours with two photographers",
      "400+ edited photographs and a 48-hour preview",
      "Complimentary engagement mini-session",
      "Fine-art album with linen cover",
    ],
  },
  {
    id: "pkg-graduation",
    name: "Graduation Session",
    unit: "studio or campus",
    description: "Celebrate the hard work with portraits on campus, in the studio or both.",
    priceKes: 10_000,
    featured: false,
    features: [
      "Up to 60 minutes of coverage",
      "25+ edited photographs",
      "Gown and personal portrait looks",
      "Family photographs included",
    ],
  },
  {
    id: "pkg-studio",
    name: "Studio Session",
    unit: "studio hour",
    description: "Clean backdrops and controlled light for portraits, content and personal branding.",
    priceKes: 8_000,
    featured: false,
    features: [
      "Backdrop and lighting styling",
      "15+ edited photographs",
      "Private online gallery",
      "Perfect for headshots and content",
    ],
  },
  {
    id: "pkg-outdoor",
    name: "Outdoor Session",
    unit: "on location",
    description: "Golden-hour portraits and family stories in a place that means something to you.",
    priceKes: 15_000,
    featured: false,
    features: [
      "Up to two hours on location",
      "35+ edited photographs",
      "Location scouting and timing",
      "Print-ready, high-resolution files",
    ],
  },
];

export const seedStudioSettings: StudioSettings = {
  profile: {
    name: "Pix by Craft",
    contactEmail: "pixbycraft@gmail.com",
    whatsappNumber: "254716919055",
    location: "Kenya",
    instagramUrl: "https://instagram.com/pix_by_craft",
    facebookUrl: "https://facebook.com/pix_by_craft",
    homepageHeadline: "Photographs that keep the feeling.",
    homepageIntroduction: "Weddings, portraits, birthdays and graduations — with pop-art portraits under Art by Alfie.",
  },
  bookingAvailability: {
    sessionBookings: true,
    printOrders: true,
  },
};

export const seedAddOns: AddOn[] = [
  { id: "fine-art-prints", name: "Fine-art A2 print set", priceKes: 3_500 },
  { id: "linen-album", name: "Linen keepsake album", priceKes: 12_000 },
  { id: "extra-hour", name: "Extra hour of coverage", priceKes: 5_000 },
  { id: "express-delivery", name: "48-hour express edit", priceKes: 3_000 },
];

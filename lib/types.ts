export type GalleryCategory =
  | "Portraits"
  | "Birthday Shoots"
  | "Weddings"
  | "Graduation"
  | "Studio Shoots"
  | "Outdoor Shoots"
  | "Art by Alfie";
export type RequestType = "Session Booking" | "Print & Album Order";
export type BookingStatus = "New" | "Confirmed" | "Completed" | "Cancelled";

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  location: string;
  camera: string;
  lens: string;
  src: string;
  featured: boolean;
  createdAt: number;
}

export interface StudioPackage {
  id: string;
  name: string;
  unit: string;
  description: string;
  priceKes: number;
  featured: boolean;
  features: string[];
}

export interface AddOn {
  id: string;
  name: string;
  priceKes: number;
}

export interface Booking {
  id: string;
  requestType: RequestType;
  category: GalleryCategory;
  clientName: string;
  clientEmail: string;
  eventDate: string;
  packageId: string;
  packageName: string;
  addOns: AddOn[];
  totalKes: number;
  notes: string;
  status: BookingStatus;
  createdAt: number;
}

export interface AdminCredentials {
  email: string;
  salt: string;
  passwordHash: string;
}

export interface StudioSettings {
  profile: {
    name: string;
    contactEmail: string;
    whatsappNumber: string;
    location: string;
    instagramUrl: string;
    facebookUrl: string;
    homepageHeadline: string;
    homepageIntroduction: string;
  };
  bookingAvailability: {
    sessionBookings: boolean;
    printOrders: boolean;
  };
}

export interface StudioStore {
  gallery: GalleryItem[];
  packages: StudioPackage[];
  addOns: AddOn[];
  bookings: Booking[];
  settings: StudioSettings;
  admin: AdminCredentials | null;
  setupTokenHash: string | null;
  sessionSecret: string;
}

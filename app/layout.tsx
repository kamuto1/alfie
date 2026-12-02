import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import "@/styles/brand.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://alfie-jade.vercel.app"),
  title: "Photography in Kenya | Pix by Craft — Alfie",
  description:
    "Book wedding, portrait, birthday, graduation, studio and outdoor photography in Kenya with Pix by Craft. Explore Alfie's photography and original pop-art portraits.",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "TVbIGqbxahs6_hJ_63G-IVLTZrRdEZLwxu8vEJmOpp4",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    siteName: "Pix by Craft",
    title: "Photography in Kenya | Pix by Craft — Alfie",
    description:
      "Wedding, portrait, birthday, graduation, studio and outdoor photography in Kenya. Explore the portfolio and contact Alfie to book.",
    images: [{ url: "/media/p-001.webp", alt: "Photography from the Pix by Craft portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Photography in Kenya | Pix by Craft — Alfie",
    description:
      "Wedding, portrait, birthday, graduation, studio and outdoor photography in Kenya.",
    images: ["/media/p-001.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

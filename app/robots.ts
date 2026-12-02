import type { MetadataRoute } from "next";

const crawlRules = {
  allow: "/",
  disallow: ["/admin", "/api/"],
};

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...crawlRules },
      { userAgent: "Googlebot", ...crawlRules },
      { userAgent: "Bingbot", ...crawlRules },
      { userAgent: "OAI-SearchBot", ...crawlRules },
    ],
    sitemap: "https://alfie-jade.vercel.app/sitemap.xml",
  };
}

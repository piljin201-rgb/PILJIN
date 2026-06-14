import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://honssulbar.local";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/owner/", "/profile/"] }],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}

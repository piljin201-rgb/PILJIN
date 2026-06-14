import type { MetadataRoute } from "next";
import { mockBars } from "@/lib/mockData";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://honssulbar.local";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/chat`, lastModified: now, changeFrequency: "hourly", priority: 0.7 },
    { url: `${BASE_URL}/mission`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${BASE_URL}/profile`, lastModified: now, changeFrequency: "weekly", priority: 0.4 },
    { url: `${BASE_URL}/owner`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];
  const barRoutes: MetadataRoute.Sitemap = mockBars.map((bar) => ({
    url: `${BASE_URL}/bar/${bar.id}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [...staticRoutes, ...barRoutes];
}

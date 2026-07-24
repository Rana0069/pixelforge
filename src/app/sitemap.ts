import type { MetadataRoute } from "next";
import { ALL_TOOLS } from "@/lib/tools";

// Prevent Vercel ISR writes — generate once at build time only
export const dynamic = "force-static";
export const revalidate = false;

const BASE_URL = "https://pixelforge.app";

const BLOG_SLUGS = [
  "how-to-compress-images-without-losing-quality",
  "best-image-formats-for-web",
  "what-is-webp-format",
  "how-to-remove-image-background-free",
  "image-seo-guide",
  "photo-editing-tips-for-beginners",
  "canva-alternatives-free",
  "how-to-resize-images-for-social-media",
  "ai-image-enhancement-tools",
  "how-to-convert-heic-to-jpg",
];

export default function sitemap(): MetadataRoute.Sitemap {
  // Use a fixed date to keep sitemap fully static at build time.
  // Update this date when you make significant content changes.
  const now = "2026-07-24T00:00:00.000Z";

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms-of-service`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/dmca`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/cookie-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const toolPages: MetadataRoute.Sitemap = ALL_TOOLS.map((tool) => ({
    url: `${BASE_URL}/${tool.id}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: tool.popular ? 0.9 : 0.8,
  }));

  const blogPages: MetadataRoute.Sitemap = BLOG_SLUGS.map((slug) => ({
    url: `${BASE_URL}/blog/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...toolPages, ...blogPages];
}

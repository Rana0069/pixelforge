import type { MetadataRoute } from "next";

// Prevent Vercel ISR writes — generate once at build time only
export const dynamic = "force-static";
export const revalidate = false;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/_next/"],
      },
    ],
    sitemap: "https://pixelforge.app/sitemap.xml",
    host: "https://pixelforge.app",
  };
}

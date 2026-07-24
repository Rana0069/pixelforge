import type { MetadataRoute } from "next";

// Prevent Vercel ISR writes — generate once at build time only
export const dynamic = "force-static";
export const revalidate = false;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PixelForge — Online Image Editor",
    short_name: "PixelForge",
    description:
      "Free online image editing platform with 50+ tools. Resize, compress, crop, convert, and enhance images in your browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090B",
    theme_color: "#8B5CF6",
    orientation: "any",
    scope: "/",
    icons: [
      { src: "/icons/icon-72.png", sizes: "72x72", type: "image/png" },
      { src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { src: "/icons/icon-128.png", sizes: "128x128", type: "image/png" },
      { src: "/icons/icon-144.png", sizes: "144x144", type: "image/png" },
      { src: "/icons/icon-152.png", sizes: "152x152", type: "image/png" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-384.png", sizes: "384x384", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["photo", "productivity", "utilities"],
    shortcuts: [
      {
        name: "Image Resizer",
        url: "/image-resizer",
        description: "Resize images quickly",
        icons: [{ src: "/icons/shortcut-resize.png", sizes: "96x96" }],
      },
      {
        name: "Image Compressor",
        url: "/image-compressor",
        description: "Compress images",
        icons: [{ src: "/icons/shortcut-compress.png", sizes: "96x96" }],
      },
    ],
  };
}
import type { Metadata } from "next";

const BASE_URL = "https://pixelforge.app";
const SITE_NAME = "PixelForge";
const DEFAULT_DESCRIPTION =
  "Free online image editor — resize, compress, crop, convert, and enhance images directly in your browser. No upload required. Fast, private, and powerful.";

interface MetadataOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  keywords?: string[];
  type?: "website" | "article";
  noIndex?: boolean;
}

export function generateMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  image = "/og-default.jpg",
  keywords = [],
  type = "website",
  noIndex = false,
}: MetadataOptions): Metadata {
  const url = `${BASE_URL}${path}`;
  const ogImage = image.startsWith("http") ? image : `${BASE_URL}${image}`;
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    keywords: [
      "image editor",
      "online image tools",
      "free image converter",
      "image compressor",
      "image resizer",
      ...keywords,
    ],
    authors: [{ name: "PixelForge Team", url: BASE_URL }],
    creator: "PixelForge",
    publisher: "PixelForge",
    metadataBase: new URL(BASE_URL),
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630, alt: fullTitle }],
      type,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
      creator: "@pixelforge",
      site: "@pixelforge",
    },
    other: {
      "theme-color": "#8B5CF6",
      "color-scheme": "dark",
      "apple-mobile-web-app-capable": "yes",
      "apple-mobile-web-app-status-bar-style": "black-translucent",
    },
  };
}

export const BASE_URL_CONST = BASE_URL;
export const SITE_NAME_CONST = SITE_NAME;

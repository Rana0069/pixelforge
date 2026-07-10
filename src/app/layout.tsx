import type { Metadata } from "next";
import { inter, poppins } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | PixelForge",
    default: "PixelForge — Free Online Image Editor & Converter",
  },
  description:
    "Free online image editor with 50+ tools. Resize, compress, crop, convert, enhance, and optimize images directly in your browser. No uploads. No registration.",
  keywords: [
    "online image editor", "free image converter", "image compressor",
    "image resizer", "background remover", "image to pdf",
    "convert image", "photo editor online", "image tools",
  ],
  authors: [{ name: "PixelForge Team" }],
  creator: "PixelForge",
  metadataBase: new URL("https://pixelforge.app"),
  alternates: { canonical: "https://pixelforge.app" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://pixelforge.app",
    siteName: "PixelForge",
    title: "PixelForge — Free Online Image Editor & Converter",
    description:
      "Free online image editing platform with 50+ tools. Works entirely in your browser — fast, private, and free.",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "PixelForge" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PixelForge — Free Online Image Editor",
    description: "50+ free image editing tools in your browser.",
    images: ["/og-default.jpg"],
    creator: "@pixelforge",
  },
  other: {
    "theme-color": "#8B5CF6",
    "color-scheme": "dark",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "PixelForge",
    "msapplication-TileColor": "#8B5CF6",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema(), websiteSchema()]),
          }}
        />
      </head>
      <body className="font-inter antialiased">
        <ThemeProvider>
          <div className="min-h-screen flex flex-col relative">
            <Header />
            <main className="flex-1 relative z-10">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

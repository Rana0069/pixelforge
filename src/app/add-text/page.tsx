import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { StubToolPage } from "@/components/common/StubToolPage";

export const metadata: Metadata = generateMetadata({
  title: "Add Text to Image — Free Online Tool | PixelForge",
  description: "Add custom text overlays to images with full font, size, color, and style control.",
  path: "/add-text",
});

export default function Page() {
  return (
    <StubToolPage
      toolName="Add Text to Image"
      toolSlug="add-text"
      description="Add custom text overlays to images with full font, size, color, and style control."
      longDescription="PixelForge's Add Text to Image works entirely in your browser — no uploads, no registration, and no software to install. Fast, private, and completely free."
      features={[
        "Works 100% in your browser",
        "No file uploads to any server",
        "Free with no registration required",
        "Supports PNG, JPG, WEBP, GIF and more",
        "Download results instantly",
      ]}
      faqs={[
        { question: "Is Add Text to Image free?", answer: "Yes, completely free with no limits." },
        { question: "Are my images uploaded to a server?", answer: "No. All processing happens locally in your browser." },
        { question: "What formats are supported?", answer: "PNG, JPG, JPEG, WEBP, GIF, BMP, SVG, and AVIF." },
      ]}
      relatedTools={[
        { name: "Image Resizer", slug: "image-resizer" },
        { name: "Image Compressor", slug: "image-compressor" },
        { name: "Image Converter", slug: "image-converter" },
        { name: "Photo Editor", slug: "photo-editor" },
        { name: "Background Remover", slug: "background-remover" },
      ]}
    />
  );
}

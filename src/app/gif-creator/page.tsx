import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { StubToolPage } from "@/components/common/StubToolPage";

export const metadata: Metadata = generateMetadata({
  title: "GIF Creator — Free Online Tool | PixelForge",
  description: "Create animated GIFs from multiple images with custom frame delay and loop settings.",
  path: "/gif-creator",
});

export default function Page() {
  return (
    <StubToolPage
      toolName="GIF Creator"
      toolSlug="gif-creator"
      description="Create animated GIFs from multiple images with custom frame delay and loop settings."
      longDescription="PixelForge's GIF Creator works entirely in your browser — no uploads, no registration, and no software to install. Fast, private, and completely free."
      features={[
        "Works 100% in your browser",
        "No file uploads to any server",
        "Free with no registration required",
        "Supports PNG, JPG, WEBP, GIF and more",
        "Download results instantly",
      ]}
      faqs={[
        { question: "Is GIF Creator free?", answer: "Yes, completely free with no limits." },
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

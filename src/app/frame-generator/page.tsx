import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { StubToolPage } from "@/components/common/StubToolPage";

export const metadata: Metadata = generateMetadata({
  title: "Frame Generator — Free Online Tool | PixelForge",
  description: "Add decorative frames, borders, and photo frames to your images.",
  path: "/frame-generator",
});

export default function Page() {
  return (
    <StubToolPage
      toolName="Frame Generator"
      toolSlug="frame-generator"
      description="Add decorative frames, borders, and photo frames to your images."
      longDescription="PixelForge's Frame Generator works entirely in your browser — no uploads, no registration, and no software to install. Fast, private, and completely free."
      features={[
        "Works 100% in your browser",
        "No file uploads to any server",
        "Free with no registration required",
        "Supports PNG, JPG, WEBP, GIF and more",
        "Download results instantly",
      ]}
      faqs={[
        { question: "Is Frame Generator free?", answer: "Yes, completely free with no limits." },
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

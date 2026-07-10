import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { StubToolPage } from "@/components/common/StubToolPage";

export const metadata: Metadata = generateMetadata({
  title: "AI Image Upscaler — Free Online Tool | PixelForge",
  description: "Upscale images 2x, 4x, or 8x using AI algorithms that preserve detail and sharpness.",
  path: "/image-upscaler",
});

export default function Page() {
  return (
    <StubToolPage
      toolName="AI Image Upscaler"
      toolSlug="image-upscaler"
      description="Upscale images 2x, 4x, or 8x using AI algorithms that preserve detail and sharpness."
      longDescription="PixelForge's AI Image Upscaler works entirely in your browser — no uploads, no registration, and no software to install. Fast, private, and completely free."
      features={[
        "Works 100% in your browser",
        "No file uploads to any server",
        "Free with no registration required",
        "Supports PNG, JPG, WEBP, GIF and more",
        "Download results instantly",
      ]}
      faqs={[
        { question: "Is AI Image Upscaler free?", answer: "Yes, completely free with no limits." },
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

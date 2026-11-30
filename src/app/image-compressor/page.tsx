import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageCompressorTool } from "@/components/tools/ImageCompressorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Compressor — Compress Images Online Without Losing Quality",
  description:
    "Compress images online for free. Reduce file size with lossy or lossless compression and export as JPG, PNG, WEBP, AVIF, PDF, and more. See before/after comparison. No uploads required.",
  path: "/image-compressor",
  keywords: ["image compressor", "compress image online", "reduce image size", "image optimizer"],
});

const FAQS = [
  { question: "What's the difference between lossy and lossless compression?", answer: "Lossy compression reduces file size significantly by discarding some image data, resulting in slightly reduced quality. Lossless compression reduces file size without any quality loss, but achieves smaller savings." },
  { question: "How much can I compress an image?", answer: "It depends on the image. A typical JPG photo can be compressed to 60-80% quality with minimal visible difference, saving 30-60% file size. PNG files with large solid areas compress very well losslessly." },
  { question: "Which format gives the best compression?", answer: "WebP typically achieves 25-35% better compression than JPG at equivalent quality. AVIF is even better but has less browser support." },
  { question: "Is there a file size limit?", answer: "PixelForge supports images up to 50MB. Since everything runs in your browser, very large files may be slower on older devices." },
];

const SCHEMAS = toolPageSchemas("Free Image Compressor", "Compress images online for free with lossy or lossless compression.", "/image-compressor",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Image Compressor", url: "/image-compressor" }], FAQS);

export default function ImageCompressorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Image Compressor" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Image Compressor</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Reduce image file size with lossy or lossless compression. Compare before/after results with a draggable slider. No uploads, 100% browser-based.</p>
        </div>
      </header>
      <div className="container-px py-8"><ImageCompressorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

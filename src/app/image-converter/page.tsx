import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageConverterTool } from "@/components/tools/ImageConverterTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Converter — Convert Images to PNG, JPG, WEBP, AVIF, GIF Online",
  description: "Convert images between PNG, JPG, JPEG, WEBP, GIF, BMP, ICO, AVIF, TIFF formats online for free. No uploads. Instant conversion in your browser.",
  path: "/image-converter",
  keywords: ["image converter", "convert image format", "png to jpg", "jpg to webp", "convert to avif"],
});

const FAQS = [
  { question: "Which image formats can I convert to?", answer: "PNG, JPG, JPEG, WEBP, GIF, BMP, ICO, AVIF (via canvas), and more." },
  { question: "Is WEBP better than JPG?", answer: "Yes — WebP offers 25-35% better compression than JPG at the same quality, with support for transparency like PNG." },
  { question: "Can I convert PNG to JPG?", answer: "Yes. Upload your PNG, select JPG as the output format, and click Convert. Transparency is replaced with a white background." },
  { question: "Does format conversion reduce quality?", answer: "Converting to a lossless format (PNG) preserves full quality. Converting to a lossy format (JPG/WEBP) reduces file size slightly." },
];

const SCHEMAS = toolPageSchemas("Free Image Converter", "Convert images between PNG, JPG, WEBP, GIF, and more formats online.", "/image-converter",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Image Converter", url: "/image-converter" }], FAQS);

export default function ImageConverterPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Image Converter" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Image Converter</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Convert images between PNG, JPG, WEBP, GIF, BMP, ICO, AVIF, and TIFF. Instant conversion, no server uploads.</p>
        </div>
      </header>
      <div className="container-px py-8"><ImageConverterTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

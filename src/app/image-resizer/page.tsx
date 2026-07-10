import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageResizerTool } from "@/components/tools/ImageResizerTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Resizer — Resize Images Online Without Quality Loss",
  description:
    "Resize images online for free. Change image size by pixels, percentage, inches, cm, or DPI. Lock aspect ratio. Batch resize multiple images. No upload, works in browser.",
  path: "/image-resizer",
  keywords: ["image resizer", "resize image online", "change image size", "resize photo", "image dimensions"],
});

const FAQS = [
  {
    question: "How do I resize an image without losing quality?",
    answer:
      "Upload your image, set the desired width and height, and enable the 'Maintain Aspect Ratio' option. We use high-quality resampling algorithms to preserve as much detail as possible.",
  },
  {
    question: "Can I resize multiple images at once?",
    answer:
      "Yes! Use the Batch Resize mode to upload and resize multiple images simultaneously. All processing happens in your browser.",
  },
  {
    question: "What units can I use to resize images?",
    answer:
      "You can resize by pixels (px), percentage (%), inches (in), centimeters (cm), millimeters (mm), or set a specific DPI for print.",
  },
  {
    question: "Will resizing reduce my image quality?",
    answer:
      "Enlarging an image beyond its original size will reduce quality. Reducing image size generally maintains quality. Our tool uses bicubic interpolation for best results.",
  },
];

const SCHEMAS = toolPageSchemas(
  "Free Image Resizer",
  "Resize images online for free. Change dimensions by pixels, percentage, DPI or physical units.",
  "/image-resizer",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Image Resizer", url: "/image-resizer" }],
  FAQS
);

export default function ImageResizerPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />

      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb
          items={[{ label: "Tools", href: "/tools" }, { label: "Image Resizer" }]}
        />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">✨ Popular</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Free Image Resizer
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl">
            Resize images online by pixels, percentage, inches, cm, or DPI. Lock aspect ratio.
            Batch resize multiple images. Works entirely in your browser — no uploads.
          </p>
        </div>
      </header>

      <div className="container-px py-8">
        <ImageResizerTool />
      </div>

      <div className="container-px pb-12">
        <FAQSection faqs={FAQS} />
      </div>
    </article>
  );
}

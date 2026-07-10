import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageToPDFTool } from "@/components/tools/ImageToPDFTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image to PDF Converter — Convert JPG, PNG to PDF Online",
  description: "Convert JPG, PNG, WEBP images to PDF online for free. Combine multiple images into one PDF. Choose page size, orientation, and margins. No uploads.",
  path: "/image-to-pdf",
  keywords: ["image to pdf", "jpg to pdf", "png to pdf", "convert image to pdf", "multiple images to pdf"],
});

const FAQS = [
  { question: "Can I combine multiple images into one PDF?", answer: "Yes! Drop multiple images and each becomes a page in the PDF. Reorder them by using the up/down arrows." },
  { question: "What page sizes are supported?", answer: "A4, A3, US Letter, US Legal, and Fit to Image (page size matches image dimensions)." },
  { question: "Will the image quality be preserved?", answer: "Yes — images are embedded at full quality in the PDF." },
  { question: "Is there a limit on number of images?", answer: "No hard limit. Processing happens in your browser, so very large batches may be slow on older devices." },
];

const SCHEMAS = toolPageSchemas("Free Image to PDF Converter", "Convert images to PDF and combine multiple images into one PDF document.", "/image-to-pdf",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Image to PDF", url: "/image-to-pdf" }], FAQS);

export default function ImageToPDFPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Image to PDF" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Image to PDF Converter</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Convert JPG, PNG, and WEBP images to PDF. Combine multiple images into a single PDF document. Choose page size and orientation. No uploads.</p>
        </div>
      </header>
      <div className="container-px py-8"><ImageToPDFTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

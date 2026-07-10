import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { RotateFlipTool } from "@/components/tools/RotateFlipTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Rotate Tool — Rotate Images Online 90, 180, 270 Degrees",
  description: "Rotate images online for free. Rotate 90, 180, 270 degrees or any custom angle. Flip horizontal or vertical. No uploads required.",
  path: "/image-rotate",
  keywords: ["rotate image online", "rotate photo", "image rotation", "flip image"],
});

const FAQS = [
  { question: "Can I rotate by any angle?", answer: "Yes! Use the custom angle slider to rotate by any degree from 0 to 359." },
  { question: "Can I flip an image horizontally and rotate at the same time?", answer: "Yes — you can combine any rotation angle with horizontal and/or vertical flip simultaneously." },
  { question: "Does rotation change the image quality?", answer: "No quality loss at 90°, 180°, or 270°. Custom angles may have minimal interpolation artifacts, especially on hard edges." },
];

const SCHEMAS = toolPageSchemas("Free Image Rotate Tool", "Rotate images online by 90, 180, 270 degrees or any angle.", "/image-rotate",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Rotate Image", url: "/image-rotate" }], FAQS);

export default function ImageRotatePage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Rotate Image" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Image Rotate Tool</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Rotate images 90°, 180°, 270° or any custom angle. Also flip horizontally and vertically. Live preview before downloading.</p>
        </div>
      </header>
      <div className="container-px py-8"><RotateFlipTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

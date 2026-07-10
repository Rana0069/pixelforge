import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { BackgroundRemoverTool } from "@/components/tools/BackgroundRemoverTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Background Remover — Remove Image Background Online",
  description: "Remove image backgrounds online for free. Click to remove solid backgrounds or use color-key mode. Download as transparent PNG. No uploads required.",
  path: "/background-remover",
  keywords: ["background remover", "remove background from image", "transparent background", "png background remover"],
});

const FAQS = [
  { question: "How does the background remover work?", answer: "Click on the background area of your image to sample its color. The tool uses flood-fill to remove all connected pixels of similar color. Use the tolerance slider to control how aggressively similar colors are removed." },
  { question: "What is color-key mode?", answer: "Color-key mode removes all pixels matching a specific color across the entire image, regardless of position. Best for images with a perfectly solid background like green screens." },
  { question: "What format should I save the output as?", answer: "Always save as PNG to preserve the transparent background. JPG does not support transparency." },
  { question: "Why are some background pixels still visible?", answer: "Increase the tolerance slider to catch more similar shades. If the background has many color variations, you may need to remove in multiple passes." },
];

const SCHEMAS = toolPageSchemas("Free Background Remover", "Remove image backgrounds online and download as transparent PNG.", "/background-remover",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Background Remover", url: "/background-remover" }], FAQS);

export default function BackgroundRemoverPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Background Remover" }]} />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">✨ Popular</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Background Remover</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Remove solid backgrounds from images with one click. Download as transparent PNG. Two modes: click-to-remove or color-key. Works in your browser.</p>
        </div>
      </header>
      <div className="container-px py-8"><BackgroundRemoverTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

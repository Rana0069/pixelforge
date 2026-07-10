import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ColorPaletteGeneratorTool } from "@/components/tools/ColorPaletteGeneratorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Color Palette Generator — Extract Colors from Any Image",
  description: "Extract a beautiful color palette from any image. Get HEX, RGB, and HSL codes. Copy as CSS variables. Free online tool, no uploads.",
  path: "/color-palette-generator",
  keywords: ["color palette generator", "extract colors from image", "image color palette", "dominant colors", "color extractor"],
});

const FAQS = [
  { question: "How are the colors extracted?", answer: "We sample pixels from your image and use color quantization to find the most dominant, visually distinct colors. Similar colors are merged to give you a clean, usable palette." },
  { question: "Can I copy the colors as CSS variables?", answer: "Yes! Click Copy CSS to get a :root block with all your palette colors as CSS custom properties, ready to paste into your stylesheet." },
  { question: "How many colors can I extract?", answer: "Choose from 4, 6, 8, 10, or 12 dominant colors." },
  { question: "What formats are the color values in?", answer: "HEX (#8B5CF6), RGB (rgb(139, 92, 246)), and HSL (hsl(258, 90%, 66%))." },
];

const SCHEMAS = toolPageSchemas("Free Color Palette Generator", "Extract dominant colors from any image and get HEX, RGB, and HSL values.", "/color-palette-generator",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Color Palette", url: "/color-palette-generator" }], FAQS);

export default function ColorPaletteGeneratorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Color Palette Generator" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Color Palette Generator</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Extract a beautiful color palette from any photo or image. Get HEX, RGB, and HSL values. Copy as CSS variables for your design projects.</p>
        </div>
      </header>
      <div className="container-px py-8"><ColorPaletteGeneratorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

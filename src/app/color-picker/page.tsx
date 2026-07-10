import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ColorPickerTool } from "@/components/tools/ColorPickerTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Color Picker — Pick Colors from Any Image (HEX, RGB, HSL)",
  description: "Pick any color from an image and get the HEX, RGB, and HSL values instantly. Click anywhere on your image. Color history included. No uploads.",
  path: "/color-picker",
  keywords: ["color picker", "pick color from image", "image color extractor", "hex color picker"],
});

const FAQS = [
  { question: "How do I pick a color from an image?", answer: "Upload your image, then click anywhere on it. The exact HEX, RGB, and HSL color values will appear instantly." },
  { question: "Can I pick multiple colors?", answer: "Yes — every color you click is saved to your color history. You can pick up to 20 colors and click any to revisit it." },
  { question: "What color formats are supported?", answer: "HEX (e.g. #8B5CF6), RGB (rgb(139, 92, 246)), and HSL (hsl(258, 90%, 66%))." },
  { question: "Can I copy the color values?", answer: "Yes! Click the copy icon next to any color value to copy it to your clipboard instantly." },
];

const SCHEMAS = toolPageSchemas("Free Image Color Picker", "Pick exact colors from images and get HEX, RGB, HSL values.", "/color-picker",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Color Picker", url: "/color-picker" }], FAQS);

export default function ColorPickerPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Color Picker" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Image Color Picker</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Click any pixel in your image to get the exact HEX, RGB, and HSL color values. Build color palettes. Works in your browser.</p>
        </div>
      </header>
      <div className="container-px py-8"><ColorPickerTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

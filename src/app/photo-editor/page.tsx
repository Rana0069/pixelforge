import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { PhotoEditorTool } from "@/components/tools/PhotoEditorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Online Photo Editor — Edit Photos in Browser",
  description:
    "Edit photos online for free. Adjust brightness, contrast, saturation, exposure, temperature, blur, sharpen, and apply filters. No upload. Works in browser.",
  path: "/photo-editor",
  keywords: ["photo editor online", "edit photos free", "image editor browser", "photo retouching"],
});

const FAQS = [
  { question: "Does the photo editor work on mobile?", answer: "Yes! PixelForge's photo editor is fully responsive and works on any device — phone, tablet, or desktop." },
  { question: "What adjustments can I make?", answer: "Brightness, contrast, saturation, exposure, temperature, tint, hue, blur, sharpen, and noise reduction. Plus 12 artistic filters." },
  { question: "Are there layers or advanced tools?", answer: "The current editor focuses on non-destructive global adjustments and filters. Advanced layer-based editing is coming soon." },
  { question: "Can I save my edits?", answer: "Yes — click Download to save your edited image as PNG, JPG, or WEBP at any quality setting." },
];

const SCHEMAS = toolPageSchemas("Free Online Photo Editor", "Edit photos online with professional adjustments and filters.", "/photo-editor",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Photo Editor", url: "/photo-editor" }], FAQS);

export default function PhotoEditorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Photo Editor" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Online Photo Editor</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Adjust brightness, contrast, saturation, temperature, apply filters, sharpen and more — all in your browser.</p>
        </div>
      </header>
      <div className="container-px py-8"><PhotoEditorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { WatermarkTool } from "@/components/tools/WatermarkTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Add Text to Image — Free Online Tool",
  description: "Easily add text to your images online. Choose colors, size, position, and opacity. Free, fast, and secure text overlay tool.",
  path: "/add-text",
  keywords: ["add text to image", "text overlay", "type on photo", "text on picture"],
});

const FAQS = [
  { question: "How do I add text to a photo?", answer: "Upload your photo, type your text in the box, pick a color and size, and choose where to position it on the image." },
  { question: "Can I rotate the text?", answer: "Yes, use the rotation slider to angle your text perfectly." },
  { question: "Can I make the text semi-transparent?", answer: "Yes, adjust the opacity slider to blend the text into your image seamlessly." },
];

const SCHEMAS = toolPageSchemas("Add Text to Image", "Add text overlay to photos and images.", "/add-text",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Add Text", url: "/add-text" }], FAQS);

export default function AddTextPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Add Text" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Add Text to Image</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Easily add text overlays to your pictures. Customize color, size, rotation, opacity, and position. Works completely in your browser for total privacy.</p>
        </div>
      </header>
      <div className="container-px py-8"><WatermarkTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

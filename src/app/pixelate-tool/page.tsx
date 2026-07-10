import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { PixelateTool } from "@/components/tools/PixelateTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Pixelator — Pixelate & Blur Parts of an Image",
  description: "Pixelate or blur faces, text, and sensitive areas in your photos online for free. Just drag over the area you want to hide. Works completely in your browser.",
  path: "/pixelate-tool",
  keywords: ["pixelate image", "blur photo", "censor image", "hide face in photo", "pixelate text"],
});

const FAQS = [
  { question: "How do I pixelate part of an image?", answer: "Upload your image, choose 'Pixelate' or 'Blur' mode, and simply click and drag your mouse (or finger on mobile) over the area you want to hide." },
  { question: "Is this secure for sensitive documents?", answer: "Yes! 100% of the processing happens locally in your web browser. Your images are never uploaded to our servers." },
  { question: "Can I blur multiple areas?", answer: "Yes, you can draw as many rectangles as you need. You can also mix both pixelate and blur effects on the same image." },
];

const SCHEMAS = toolPageSchemas("Free Image Pixelator", "Pixelate or blur sensitive areas of your photos.", "/pixelate-tool",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Pixelate Tool", url: "/pixelate-tool" }], FAQS);

export default function PixelateToolPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Pixelate Tool" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Image Pixelator & Blur</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Censor faces, license plates, documents or any sensitive areas. Just drag over the image to pixelate or blur it instantly. 100% private processing.</p>
        </div>
      </header>
      <div className="container-px py-8"><PixelateTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

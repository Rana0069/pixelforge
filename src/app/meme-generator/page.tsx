import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { MemeGeneratorTool } from "@/components/tools/MemeGeneratorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Meme Generator — Create Memes Online with Custom Text",
  description: "Create memes online with your own images. Add top and bottom text, choose fonts and colors. Download as JPG. Free, no watermarks, no sign-up.",
  path: "/meme-generator",
  keywords: ["meme generator", "create meme online", "meme maker", "add text to image", "free meme creator"],
});

const FAQS = [
  { question: "Can I use my own image?", answer: "Yes! Upload any image and add your own top and bottom text. No templates required." },
  { question: "What fonts are available?", answer: "Impact (classic meme font), Arial Black, Helvetica, Comic Sans MS, Georgia, Verdana, Courier New, and Times New Roman." },
  { question: "Is there a watermark on the output?", answer: "No watermarks at all. The downloaded image is completely clean." },
  { question: "What format is the output?", answer: "JPG for best compatibility and smallest file size." },
];

const SCHEMAS = toolPageSchemas("Free Meme Generator", "Create memes with custom text on any image.", "/meme-generator",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Meme Generator", url: "/meme-generator" }], FAQS);

export default function MemeGeneratorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Meme Generator" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Meme Generator</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Create memes with custom text, fonts, and colors. Upload any image or use your photos. No watermarks. Works in your browser.</p>
        </div>
      </header>
      <div className="container-px py-8"><MemeGeneratorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

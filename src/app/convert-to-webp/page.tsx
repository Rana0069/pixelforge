import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageConverterTool } from "@/components/tools/ImageConverterTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free PNG to WebP Converter — Convert Images to WebP Online",
  description: "Convert PNG, JPG, JPEG, GIF, and BMP to WebP format online for free. Reduce file size by up to 35% with WebP. No uploads — converts in your browser.",
  path: "/convert-to-webp",
  keywords: ["convert to webp", "png to webp", "jpg to webp", "image to webp", "webp converter"],
});

const FAQS = [
  { question: "Why should I convert to WebP?", answer: "WebP delivers 25-35% smaller file sizes than JPG at the same quality and supports transparency like PNG. It is supported by all modern browsers." },
  { question: "Is WebP supported everywhere?", answer: "WebP is supported by Chrome, Firefox, Safari 14+, Edge, and Opera — covering 95%+ of users. Always provide a JPG fallback for older Safari." },
  { question: "Does converting to WebP lose quality?", answer: "At 90%+ quality, the difference is invisible to the human eye. At 80% quality (default), file sizes are dramatically smaller with minimal visible loss." },
];

const SCHEMAS = toolPageSchemas("Free PNG to WebP Converter", "Convert PNG, JPG, and GIF images to WebP format online.", "/convert-to-webp",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Convert to WebP", url: "/convert-to-webp" }], FAQS);

export default function ConvertToWebPPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Convert to WebP" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Convert to WebP</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Convert PNG, JPG, GIF, and other formats to modern WebP. Save 25-35% file size with no visible quality loss.</p>
        </div>
      </header>
      <div className="container-px py-8"><ImageConverterTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

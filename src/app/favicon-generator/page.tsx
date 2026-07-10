import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { FaviconGeneratorTool } from "@/components/tools/FaviconGeneratorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Favicon Generator — Create Favicon from Image (All Sizes)",
  description: "Generate all favicon sizes (16x16 to 512x512) from any image online for free. Download PNG favicons for websites and web apps. No uploads.",
  path: "/favicon-generator",
  keywords: ["favicon generator", "create favicon", "favicon from image", "website icon generator"],
});

const FAQS = [
  { question: "What favicon sizes should I generate?", answer: "At minimum: 16x16, 32x32, and 48x48 for browsers. Add 192x192 and 512x512 for PWA/Android. Add 180x180 for Apple Touch Icon." },
  { question: "What image format is best for favicons?", answer: "PNG with a transparent background works best. If your logo has a solid background, use PNG anyway for universal compatibility." },
  { question: "How do I add favicons to my website?", answer: "Place the PNG files in your root directory (or /public in Next.js) and add <link rel='icon'> tags in your HTML <head>. See the code snippet in the tool." },
  { question: "Does PixelForge generate .ico files?", answer: "Currently we export PNG format which is supported by all modern browsers. ICO format support is coming soon." },
];

const SCHEMAS = toolPageSchemas("Free Favicon Generator", "Create all favicon sizes from any image for websites and web apps.", "/favicon-generator",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Favicon Generator", url: "/favicon-generator" }], FAQS);

export default function FaviconGeneratorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Favicon Generator" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Favicon Generator</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Create all favicon sizes (16×16 to 512×512) from any image. Download PNG files ready to use on your website. No uploads, no sign-up.</p>
        </div>
      </header>
      <div className="container-px py-8"><FaviconGeneratorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { WatermarkTool } from "@/components/tools/WatermarkTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Watermark Tool — Add Text & Image Watermarks",
  description: "Add text or image watermarks to your photos online for free. Protect your images with custom tiled or corner watermarks. Adjust opacity and rotation.",
  path: "/add-watermark",
  keywords: ["add watermark", "watermark image", "protect photo", "text watermark", "logo watermark"],
});

const FAQS = [
  { question: "Can I use my logo as a watermark?", answer: "Yes! Select 'Image' mode and upload your logo (PNG with transparency works best). You can adjust its scale, opacity, and position." },
  { question: "What is a tiled watermark?", answer: "A tiled watermark repeats your text or logo in a pattern across the entire image. This provides the highest level of protection against unauthorized use." },
  { question: "Is my original image safe?", answer: "Yes, 100%. All processing happens in your browser and your images are never uploaded to any server." },
];

const SCHEMAS = toolPageSchemas("Free Watermark Tool", "Add text or image watermarks to protect your photos.", "/add-watermark",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Add Watermark", url: "/add-watermark" }], FAQS);

export default function AddWatermarkPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Add Watermark" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Add Watermark</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Protect your images from unauthorized use. Add custom text or image watermarks, adjust opacity and rotation, or tile the watermark across the entire photo.</p>
        </div>
      </header>
      <div className="container-px py-8"><WatermarkTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

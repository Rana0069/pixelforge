import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { SocialMediaResizeTool } from "@/components/tools/SocialMediaResizeTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Social Media Image Resizer — Resize for Instagram, YouTube, Twitter & More",
  description: "Resize images for any social media platform. Get perfect dimensions for Instagram, YouTube, Twitter/X, Facebook, LinkedIn, TikTok, Pinterest, and Snapchat. Free, no uploads.",
  path: "/social-media-resize",
  keywords: ["social media image resize", "instagram size", "youtube thumbnail size", "facebook image size", "twitter image size"],
});

const FAQS = [
  { question: "What are the correct Instagram image sizes?", answer: "Square: 1080×1080, Portrait: 1080×1350, Story/Reels: 1080×1920, Landscape: 1080×566." },
  { question: "What size should a YouTube thumbnail be?", answer: "1280×720 pixels (16:9 ratio). This is the standard YouTube thumbnail size." },
  { question: "What's the Twitter/X header size?", answer: "1500×500 pixels (3:1 ratio). Profile photos should be 400×400." },
  { question: "Can I resize for multiple platforms at once?", answer: "Yes! Each platform tab lets you select specific sizes and batch resize them all at once. Download all results in one click." },
];

const SCHEMAS = toolPageSchemas("Social Media Image Resizer", "Resize images to perfect dimensions for every social media platform.", "/social-media-resize",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Social Media Resize", url: "/social-media-resize" }], FAQS);

export default function SocialMediaResizePage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Social Media Resize" }]} />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">📱 Popular</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Social Media Image Resizer</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Instantly resize images for Instagram, YouTube, Twitter, Facebook, LinkedIn, TikTok, Pinterest, and Snapchat — all correct sizes, all in one tool.</p>
        </div>
      </header>
      <div className="container-px py-8"><SocialMediaResizeTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

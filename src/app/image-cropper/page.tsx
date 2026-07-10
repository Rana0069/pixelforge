import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ImageCropperTool } from "@/components/tools/ImageCropperTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Image Cropper — Crop Images Online to Any Size or Shape",
  description: "Crop images online for free. Crop to any size, aspect ratio (1:1, 4:3, 16:9, 9:16), or circle shape. Interactive drag-and-drop cropping. No uploads required.",
  path: "/image-cropper",
  keywords: ["image cropper", "crop image online", "crop photo", "circle crop", "crop to ratio"],
});

const FAQS = [
  { question: "How do I crop an image to a circle?", answer: "Upload your image, select the 'Circle' preset, position the crop box, and click Crop. Export as PNG to preserve the transparency." },
  { question: "Can I crop to a specific aspect ratio?", answer: "Yes! Choose from 1:1 (square), 4:3, 16:9, 3:2, 2:3, or 9:16 story format. Or enter exact pixel dimensions manually." },
  { question: "How do I crop precisely?", answer: "Enter exact X, Y, Width, and Height values in the pixel input fields for pixel-perfect cropping." },
  { question: "What format should I export the cropped image as?", answer: "Use PNG if you need transparency (especially for circle crops). Use JPG or WEBP for photos with smaller file sizes." },
];

const SCHEMAS = toolPageSchemas("Free Image Cropper", "Crop images online to any size or shape including circle, square, and widescreen.", "/image-cropper",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Image Cropper", url: "/image-cropper" }], FAQS);

export default function ImageCropperPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Image Cropper" }]} />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">✂️ Popular</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free Image Cropper</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Crop images to any size, aspect ratio, or circle shape. Drag handles to adjust. No uploads — works entirely in your browser.</p>
        </div>
      </header>
      <div className="container-px py-8"><ImageCropperTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

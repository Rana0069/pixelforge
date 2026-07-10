import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { EXIFRemoverTool } from "@/components/tools/EXIFRemoverTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free EXIF Remover — Strip Image Metadata & Protect Privacy",
  description: "Remove EXIF metadata from photos online. Strip GPS location, camera model, date, and all hidden data. No uploads. 100% private — works in your browser.",
  path: "/exif-remover",
  keywords: ["exif remover", "remove image metadata", "strip exif data", "photo privacy", "remove gps from photo"],
});

const FAQS = [
  { question: "What EXIF data does this tool remove?", answer: "All of it — GPS coordinates, camera make and model, lens info, shutter speed, ISO, aperture, date and time, software used, author/copyright, and embedded thumbnail previews." },
  { question: "Why should I remove EXIF data?", answer: "Photos taken with smartphones contain embedded GPS coordinates. When you share photos online, anyone can extract your exact location. Stripping EXIF protects your privacy." },
  { question: "Does removing EXIF affect image quality?", answer: "No. EXIF data is metadata stored alongside the image. Removing it has no effect on the visual quality of the photo." },
  { question: "How does the browser-based EXIF removal work?", answer: "We draw your image to an HTML5 Canvas element and export it as a new file. This process creates a pixel-perfect copy with no embedded metadata." },
];

const SCHEMAS = toolPageSchemas("Free EXIF Remover", "Strip all EXIF metadata from photos to protect your privacy.", "/exif-remover",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "EXIF Remover", url: "/exif-remover" }], FAQS);

export default function EXIFRemoverPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "EXIF Remover" }]} />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">🔒 Privacy</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free EXIF Metadata Remover</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Strip GPS location, camera data, and all hidden EXIF metadata from your photos before sharing. Works entirely in your browser — nothing is uploaded.</p>
        </div>
      </header>
      <div className="container-px py-8"><EXIFRemoverTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

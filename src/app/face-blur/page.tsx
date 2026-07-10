import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { PixelateTool } from "@/components/tools/PixelateTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free Face Blur Tool — Blur Faces in Photos Online",
  description: "Blur faces in photos easily and securely online. Draw over faces to anonymize images. Fast, free, and no image uploads required.",
  path: "/face-blur",
  keywords: ["blur face online", "face blurrer", "hide face in photo", "censor face", "anonymize photo"],
});

const FAQS = [
  { question: "Is it safe to upload photos of people?", answer: "Yes, because your photos are never actually uploaded! The blur effect is applied directly inside your device's browser using JavaScript." },
  { question: "How do I blur a face?", answer: "Upload your photo, select the 'Blur' tool (or Pixelate), adjust the intensity slider, and drag a box over the face you want to hide." },
  { question: "Can I undo a mistake?", answer: "Yes, use the Undo button to remove the last blurred area you created." },
];

const SCHEMAS = toolPageSchemas("Free Face Blur Tool", "Securely blur faces in photos directly in your browser.", "/face-blur",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "Face Blur", url: "/face-blur" }], FAQS);

export default function FaceBlurPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Face Blur" }]} />
        <div className="mt-4">
          <span className="badge badge-purple mb-3 inline-flex">🔒 Privacy First</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Face Blur Tool</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Securely blur or pixelate faces in your photos to protect privacy. Drag over any face to hide it. 100% private — images never leave your device.</p>
        </div>
      </header>
      <div className="container-px py-8"><PixelateTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

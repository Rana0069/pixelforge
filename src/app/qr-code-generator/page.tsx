import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { QRCodeGeneratorTool } from "@/components/tools/QRCodeGeneratorTool";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { toolPageSchemas } from "@/lib/schema";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata: Metadata = generateMetadata({
  title: "Free QR Code Generator — Create Custom QR Codes Online",
  description: "Generate QR codes for URLs, WiFi, email, phone, SMS, vCard, and text. Customize colors and size. Download as PNG. Free, no sign-up.",
  path: "/qr-code-generator",
  keywords: ["qr code generator", "create qr code", "free qr code", "wifi qr code", "custom qr code"],
});

const FAQS = [
  { question: "What can I encode in a QR code?", answer: "URLs, email addresses, phone numbers, SMS messages, WiFi network credentials, vCard contact info, or any plain text up to around 3000 characters." },
  { question: "What error correction level should I choose?", answer: "Use M (15%) for standard use. Use H (30%) if your QR code will be printed on merchandise, since it can handle partial physical damage." },
  { question: "What size should my QR code be?", answer: "For web/digital use: 200-400px. For print: at least 300px, ideally 1000px or more for sharp output." },
  { question: "Can I make a colored QR code?", answer: "Yes! Customize the foreground and background colors. Ensure there is enough contrast — dark foreground on light background works best." },
];

const SCHEMAS = toolPageSchemas("Free QR Code Generator", "Create custom QR codes for URLs, WiFi, contacts, and more.", "/qr-code-generator",
  [{ name: "Home", url: "/" }, { name: "Tools", url: "/tools" }, { name: "QR Code Generator", url: "/qr-code-generator" }], FAQS);

export default function QRCodeGeneratorPage() {
  return (
    <article className="min-h-screen pt-20">
      <SchemaMarkup schema={SCHEMAS} />
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "QR Code Generator" }]} />
        <div className="mt-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Free QR Code Generator</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Create custom QR codes for URLs, WiFi, contacts, email, and more. Customize colors, size, and error correction. Download as PNG.</p>
        </div>
      </header>
      <div className="container-px py-8"><QRCodeGeneratorTool /></div>
      <div className="container-px pb-12"><FAQSection faqs={FAQS} /></div>
    </article>
  );
}

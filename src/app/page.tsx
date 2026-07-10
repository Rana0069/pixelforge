import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { PopularToolsSection } from "@/components/home/PopularToolsSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { BlogPreviewSection } from "@/components/home/BlogPreviewSection";
import { FAQSection } from "@/components/home/FAQSection";
import { StatsSection } from "@/components/home/StatsSection";
import { AllToolsSection } from "@/components/home/AllToolsSection";
import { organizationSchema, websiteSchema, faqSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "PixelForge — Free Online Image Editor & Converter",
  description:
    "Free online image editor with 50+ powerful tools. Resize, compress, crop, convert, and enhance images directly in your browser. No uploads. No registration. 100% private.",
  alternates: { canonical: "https://pixelforge.app" },
};

const FAQ_DATA = [
  {
    question: "Is PixelForge completely free to use?",
    answer:
      "Yes! PixelForge is 100% free to use. All 50+ image editing tools are available without any registration, subscription, or payment required.",
  },
  {
    question: "Are my images uploaded to a server?",
    answer:
      "No. All image processing happens entirely in your browser using modern web technologies like Canvas API and WebAssembly. Your images never leave your device.",
  },
  {
    question: "What image formats does PixelForge support?",
    answer:
      "PixelForge supports PNG, JPG, JPEG, WEBP, GIF, SVG, AVIF, BMP, ICO, TIFF, and more. You can also convert between these formats with a single click.",
  },
  {
    question: "Can I use PixelForge offline?",
    answer:
      "Yes! PixelForge is a Progressive Web App (PWA). You can install it on your device and use many features even without an internet connection.",
  },
  {
    question: "What is the maximum file size I can upload?",
    answer:
      "PixelForge supports files up to 50MB. Since processing happens in your browser, very large files may be slower on older devices.",
  },
  {
    question: "Does PixelForge work on mobile devices?",
    answer:
      "Absolutely! PixelForge is fully responsive and works great on smartphones and tablets. You can install it as a PWA on iOS and Android for the best experience.",
  },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            organizationSchema(),
            websiteSchema(),
            faqSchema(FAQ_DATA),
          ]),
        }}
      />
      <HeroSection />
      <PopularToolsSection />
      <StatsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <AllToolsSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <BlogPreviewSection />
      <FAQSection faqs={FAQ_DATA} />
    </>
  );
}

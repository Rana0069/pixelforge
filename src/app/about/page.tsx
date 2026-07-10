import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export const metadata: Metadata = generateMetadata({
  title: "About PixelForge | PixelForge",
  description: "Learn about PixelForge — the free online image editing platform built for designers, developers, and creators.",
  path: "/about",
});

export default function Page() {
  return (
    <main className="min-h-screen pt-24">
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "About PixelForge" }]} />
        <h1 className="mt-4 text-4xl font-bold text-white">About PixelForge</h1>
      </header>
      <div className="container-px py-10 max-w-4xl">
        <div className="glass-card rounded-2xl p-8 prose prose-invert max-w-none">
          <p className="text-zinc-400 text-lg">
            Learn about PixelForge — the free online image editing platform built for designers, developers, and creators.
          </p>
          <p className="text-zinc-500 mt-6">
            Last updated: January 1, 2025
          </p>
          <div className="mt-8 space-y-6 text-zinc-400 leading-relaxed">
            <section>
              <h2 className="text-white font-bold text-xl mb-3">Overview</h2>
              <p>
                PixelForge is a free, browser-based image editing platform. All image processing 
                occurs entirely on your device using modern Web APIs including Canvas, WebAssembly, 
                and TensorFlow.js. Your images are never uploaded to our servers.
              </p>
            </section>
            <section>
              <h2 className="text-white font-bold text-xl mb-3">Contact Us</h2>
              <p>
                For any questions regarding this page, please contact us at:{" "}
                <a href="mailto:legal@pixelforge.app" className="text-purple-400 hover:text-purple-300">
                  legal@pixelforge.app
                </a>
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

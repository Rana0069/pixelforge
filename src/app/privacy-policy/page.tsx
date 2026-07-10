import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export const metadata: Metadata = generateMetadata({
  title: "Privacy Policy | PixelForge",
  description: "PixelForge's Privacy Policy. Your images never leave your device — we take privacy seriously.",
  path: "/privacy-policy",
});

export default function Page() {
  return (
    <main className="min-h-screen pt-24">
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Privacy Policy" }]} />
        <h1 className="mt-4 text-4xl font-bold text-white">Privacy Policy</h1>
      </header>
      <div className="container-px py-10 max-w-4xl">
        <div className="glass-card rounded-2xl p-8 prose prose-invert max-w-none">
          <p className="text-zinc-400 text-lg">
            PixelForge's Privacy Policy. Your images never leave your device — we take privacy seriously.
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

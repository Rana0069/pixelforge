"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap, ArrowRight, Heart
} from "lucide-react";

const FOOTER_LINKS = {
  "Popular Tools": [
    { label: "Image Resizer", href: "/image-resizer" },
    { label: "Image Compressor", href: "/image-compressor" },
    { label: "Background Remover", href: "/background-remover" },
    { label: "Image Converter", href: "/image-converter" },
    { label: "Image Cropper", href: "/image-cropper" },
    { label: "Photo Editor", href: "/photo-editor" },
  ],
  "AI Tools": [
    { label: "AI Enhancer", href: "/ai-image-enhancer" },
    { label: "Image Upscaler", href: "/image-upscaler" },
    { label: "Face Blur", href: "/face-blur" },
    { label: "OCR Text Extraction", href: "/ocr-text-extraction" },
    { label: "Remove Noise", href: "/remove-noise" },
  ],
  "Convert": [
    { label: "Convert to WebP", href: "/convert-to-webp" },
    { label: "Image to PDF", href: "/image-to-pdf" },
    { label: "PDF to Image", href: "/pdf-to-image" },
    { label: "GIF Creator", href: "/gif-creator" },
    { label: "Favicon Generator", href: "/favicon-generator" },
  ],
  "Company": [
    { label: "About Us", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
    { label: "DMCA", href: "/dmca" },
  ],
};

const SOCIAL_LINKS = [
  { label: "X (Twitter)", href: "https://x.com/pixelforge", abbr: "𝕏" },
  { label: "GitHub", href: "https://github.com/pixelforge", abbr: "GH" },
  { label: "LinkedIn", href: "https://linkedin.com/company/pixelforge", abbr: "in" },
  { label: "YouTube", href: "https://youtube.com/@pixelforge", abbr: "▶" },
];

export function Footer() {
  return (
    <footer
      className="relative border-t border-white/5 bg-[#09090B]"
      role="contentinfo"
      aria-label="Site footer"
    >
      {/* Top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

      {/* Newsletter strip */}
      <div className="border-b border-white/5">
        <div className="container-px py-12">
          <div className="glass-card rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-poppins text-xl font-bold text-white mb-1">
                Get image editing tips & updates
              </h3>
              <p className="text-zinc-400 text-sm">
                Join 50,000+ designers and developers. No spam, ever.
              </p>
            </div>
            <form
              className="flex gap-2 w-full md:w-auto"
              onSubmit={(e) => e.preventDefault()}
              aria-label="Newsletter subscription"
            >
              <input
                type="email"
                placeholder="you@example.com"
                className="flex-1 md:w-64 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 text-sm focus:outline-none focus:border-purple-500/50 transition-colors"
                aria-label="Email address"
                required
              />
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-all btn-glow whitespace-nowrap"
              >
                Subscribe
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer links */}
      <div className="container-px py-14">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand column */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4" aria-label="PixelForge">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-poppins font-bold text-xl text-white">
                Pixel<span className="gradient-text">Forge</span>
              </span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed mb-4 max-w-xs">
              The all-in-one online image editing platform. 50+ tools. Works entirely in your browser. Free forever.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map(({ label, href, abbr }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-zinc-400 hover:text-purple-400 hover:border-purple-500/30 hover:bg-purple-500/10 transition-all text-xs font-bold"
                  aria-label={label}
                >
                  {abbr}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-white font-semibold text-sm mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-zinc-500 hover:text-zinc-200 text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5">
        <div className="container-px py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-zinc-600 text-xs text-center sm:text-left">
            © {new Date().getFullYear()} PixelForge. All rights reserved.
          </p>
          <p className="text-zinc-600 text-xs flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-pink-500 fill-pink-500" /> for creators worldwide
          </p>
          <div className="flex items-center gap-4">
            {["Privacy", "Terms", "Cookies"].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase().replace(" ", "-")}-policy`}
                className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

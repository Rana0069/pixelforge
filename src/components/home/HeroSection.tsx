"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { Upload, Zap, Sparkles, ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const QUICK_TOOLS = [
  { label: "Resize", href: "/image-resizer", emoji: "📐" },
  { label: "Compress", href: "/image-compressor", emoji: "🗜️" },
  { label: "Convert", href: "/image-converter", emoji: "🔄" },
  { label: "Remove BG", href: "/background-remover", emoji: "✂️" },
  { label: "Crop", href: "/image-cropper", emoji: "✂" },
  { label: "Filters", href: "/image-filters", emoji: "🎨" },
];

export function HeroSection() {
  const router = useRouter();
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        // Store in sessionStorage and redirect to photo editor
        const url = URL.createObjectURL(files[0]);
        sessionStorage.setItem("pf-upload-url", url);
        sessionStorage.setItem("pf-upload-name", files[0].name);
        router.push("/photo-editor");
      }
    },
    [router]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".bmp"],
    },
    maxSize: 50 * 1024 * 1024,
    multiple: false,
    noClick: true,
  });

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      aria-labelledby="hero-heading"
    >
      {/* Background */}
      <div className="absolute inset-0 hero-grid" aria-hidden="true" />
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(139,92,246,0.25) 0%, transparent 70%)",
        }}
      />

      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl animate-pulse opacity-20" style={{ background: "radial-gradient(circle, #8B5CF6, transparent)" }} aria-hidden="true" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full blur-3xl animate-pulse opacity-15" style={{ background: "radial-gradient(circle, #EC4899, transparent)", animationDelay: "1s" }} aria-hidden="true" />

      <div className="container-px relative z-10 text-center py-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-center mb-6"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            50+ Free Image Tools — No Registration Required
            <Sparkles className="w-3.5 h-3.5" />
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          id="hero-heading"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-poppins text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-tight mb-6"
        >
          Edit Images Like a{" "}
          <span className="gradient-text glow-text">Pro</span>
          <br />
          <span className="text-zinc-300 font-medium text-4xl sm:text-5xl md:text-6xl">
            Right in Your Browser
          </span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10"
        >
          Resize, compress, crop, convert, and enhance images — all in one place.
          Zero uploads. Zero registration. 100% private and free.
        </motion.p>

        {/* Drop Zone */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-2xl mx-auto mb-8"
        >
          <div
            {...getRootProps()}
            className={`relative rounded-2xl border-2 border-dashed p-8 sm:p-12 transition-all cursor-default ${
              isDragActive
                ? "border-purple-400 bg-purple-500/10"
                : "border-purple-500/25 bg-purple-500/5 hover:border-purple-500/40 hover:bg-purple-500/8"
            }`}
            aria-label="Drop zone for images"
          >
            <input {...getInputProps()} />

            {isDragActive ? (
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="text-center"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center animate-pulse-glow">
                  <Upload className="w-10 h-10 text-purple-400" />
                </div>
                <p className="text-purple-300 font-semibold text-xl">Drop to start editing!</p>
              </motion.div>
            ) : (
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Upload className="w-9 h-9 text-zinc-400" />
                </div>
                <p className="text-white font-semibold text-xl mb-2">
                  Drag & drop your image here
                </p>
                <p className="text-zinc-500 mb-5">PNG, JPG, WEBP, GIF, SVG, AVIF, BMP supported</p>
                <label className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all btn-glow cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Browse Files
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => e.target.files && onDrop(Array.from(e.target.files))}
                    aria-label="Upload image file"
                  />
                </label>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick tool chips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2 mb-10"
        >
          <span className="text-zinc-600 text-sm mr-1">Quick access:</span>
          {QUICK_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 text-zinc-300 hover:text-white hover:border-purple-500/25 hover:bg-purple-500/8 transition-all text-sm"
            >
              <span>{tool.emoji}</span>
              {tool.label}
            </Link>
          ))}
          <Link
            href="/tools"
            className="flex items-center gap-1 px-3 py-1.5 text-purple-400 hover:text-purple-300 text-sm transition-colors"
          >
            All tools
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        {/* Social proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-500"
        >
          {[
            { icon: "⚡", text: "No uploads to server" },
            { icon: "🔒", text: "100% private" },
            { icon: "💰", text: "Forever free" },
            { icon: "🌐", text: "Works offline (PWA)" },
          ].map((item) => (
            <span key={item.text} className="flex items-center gap-1.5">
              <span>{item.icon}</span>
              {item.text}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

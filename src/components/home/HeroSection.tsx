"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { QuickToolsHub } from "@/components/home/QuickToolsHub";

export function HeroSection() {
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

      <div className="container-px relative z-10 py-20 w-full">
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
          className="font-poppins text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-tight mb-4 text-center"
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
          className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 text-center"
        >
          Resize, compress, crop, convert, and enhance images — all in one place.
          Zero uploads. Zero registration. 100% private and free.
        </motion.p>

        {/* Quick Tools Hub — replaces the old dropzone + quick links */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-4xl mx-auto mb-10"
        >
          <QuickToolsHub />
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

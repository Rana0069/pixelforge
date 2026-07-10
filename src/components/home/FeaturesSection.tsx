"use client";

import { motion } from "framer-motion";
import {
  Zap, Shield, Globe, Smartphone, Layers, Wand2,
  Clock, Download, Infinity, Lock
} from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "All processing happens in your browser using hardware-accelerated APIs. No waiting for server uploads.",
    color: "#F59E0B",
  },
  {
    icon: Shield,
    title: "100% Private",
    description: "Your images never leave your device. We don't store, analyze, or access any of your files.",
    color: "#10B981",
  },
  {
    icon: Globe,
    title: "Works Everywhere",
    description: "Any device, any browser, any OS. No plugins or software installation required.",
    color: "#3B82F6",
  },
  {
    icon: Smartphone,
    title: "Mobile Ready",
    description: "Fully optimized for touch screens. Install as a PWA on iOS or Android for native-like experience.",
    color: "#8B5CF6",
  },
  {
    icon: Layers,
    title: "50+ Tools",
    description: "From basic resize and crop to AI-powered background removal and enhancement — everything in one place.",
    color: "#EC4899",
  },
  {
    icon: Wand2,
    title: "AI Powered",
    description: "Advanced AI models run directly in your browser for background removal, upscaling, and enhancement.",
    color: "#06B6D4",
  },
  {
    icon: Clock,
    title: "Instant Results",
    description: "Process images in milliseconds. Preview changes in real-time before downloading.",
    color: "#F97316",
  },
  {
    icon: Infinity,
    title: "No Limits",
    description: "No file count limits. No daily quotas. Use PixelForge as much as you need, completely free.",
    color: "#A855F7",
  },
  {
    icon: Download,
    title: "Multiple Formats",
    description: "Export to PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, TIFF, SVG, and PDF.",
    color: "#14B8A6",
  },
];

export function FeaturesSection() {
  return (
    <section className="section-py border-t border-white/5" aria-labelledby="features-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="badge badge-purple mb-4">Why PixelForge</span>
          <h2 id="features-heading" className="text-white font-bold mb-4">
            Everything You Need,{" "}
            <span className="gradient-text">Nothing You Don&apos;t</span>
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Built for speed, privacy, and simplicity. No bloat, no barriers — just powerful image tools that work.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass-card rounded-2xl p-6 group hover:border-white/10"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${feature.color}18`, border: `1px solid ${feature.color}30` }}
                >
                  <Icon className="w-5 h-5" style={{ color: feature.color }} />
                </div>
                <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

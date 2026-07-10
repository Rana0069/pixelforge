"use client";

import { motion } from "framer-motion";
import { Upload, Sliders, Download } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Upload,
    title: "Upload Your Image",
    description:
      "Drag & drop or click to upload. Supports PNG, JPG, WEBP, GIF, SVG, AVIF, BMP, TIFF, and more. Up to 50MB.",
    color: "#8B5CF6",
  },
  {
    step: "02",
    icon: Sliders,
    title: "Edit & Customize",
    description:
      "Use any of our 50+ tools. Preview changes in real-time. Undo, redo, zoom, and pan as needed.",
    color: "#EC4899",
  },
  {
    step: "03",
    icon: Download,
    title: "Download Instantly",
    description:
      "Export in any format you need — PNG, JPG, WEBP, PDF, and more. No watermarks. No quality loss.",
    color: "#06B6D4",
  },
];

export function HowItWorksSection() {
  return (
    <section className="section-py border-t border-white/5" aria-labelledby="how-it-works-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="badge badge-purple mb-4">Simple Process</span>
          <h2 id="how-it-works-heading" className="text-white font-bold mb-4">
            How It Works
          </h2>
          <p className="text-zinc-400 max-w-lg mx-auto">
            Three steps are all you need. No accounts, no tutorials, no complexity.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector lines */}
          <div className="hidden md:block absolute top-16 left-1/3 right-1/3 h-px" aria-hidden="true">
            <div className="w-full h-full bg-gradient-to-r from-purple-500/40 via-pink-500/40 to-cyan-500/40" />
          </div>

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative text-center"
              >
                {/* Step number */}
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center relative"
                    style={{ background: `${step.color}15`, border: `1px solid ${step.color}30` }}
                  >
                    <Icon className="w-8 h-8" style={{ color: step.color }} />
                    <span
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: step.color }}
                    >
                      {step.step.slice(-1)}
                    </span>
                  </div>
                </div>

                <h3 className="text-white font-semibold text-xl mb-3">{step.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

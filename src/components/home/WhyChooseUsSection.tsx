"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

const COMPARISON = [
  { feature: "Free to use", pixelforge: true, tinypng: true, canva: false, photoshop: false },
  { feature: "No registration", pixelforge: true, tinypng: true, canva: false, photoshop: false },
  { feature: "50+ tools", pixelforge: true, tinypng: false, canva: true, photoshop: true },
  { feature: "No uploads to server", pixelforge: true, tinypng: false, canva: false, photoshop: true },
  { feature: "AI-powered features", pixelforge: true, tinypng: false, canva: true, photoshop: true },
  { feature: "PWA / works offline", pixelforge: true, tinypng: false, canva: false, photoshop: false },
  { feature: "Batch processing", pixelforge: true, tinypng: true, canva: false, photoshop: true },
  { feature: "No watermarks", pixelforge: true, tinypng: true, canva: false, photoshop: true },
];

export function WhyChooseUsSection() {
  return (
    <section className="section-py border-t border-white/5" aria-labelledby="why-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="badge badge-purple mb-4">Comparison</span>
          <h2 id="why-heading" className="text-white font-bold mb-4">
            Why Choose <span className="gradient-text">PixelForge</span>?
          </h2>
          <p className="text-zinc-400 max-w-lg mx-auto">
            See how PixelForge compares to other popular image tools.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full" aria-label="Feature comparison table">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-4 text-zinc-400 font-medium text-sm w-1/3">
                    Feature
                  </th>
                  {[
                    { name: "PixelForge", highlight: true },
                    { name: "TinyPNG", highlight: false },
                    { name: "Canva", highlight: false },
                    { name: "Photoshop", highlight: false },
                  ].map((col) => (
                    <th
                      key={col.name}
                      className={`px-4 py-4 text-sm font-semibold text-center ${
                        col.highlight
                          ? "text-purple-400"
                          : "text-zinc-400"
                      }`}
                    >
                      {col.name}
                      {col.highlight && (
                        <span className="ml-1.5 badge badge-purple text-[10px]">You are here</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-white/3 ${i % 2 === 0 ? "bg-white/1" : ""}`}
                  >
                    <td className="px-6 py-3.5 text-zinc-300 text-sm">{row.feature}</td>
                    {[row.pixelforge, row.tinypng, row.canva, row.photoshop].map((val, j) => (
                      <td key={j} className="px-4 py-3.5 text-center">
                        {val ? (
                          <Check
                            className={`w-5 h-5 mx-auto ${j === 0 ? "text-purple-400" : "text-green-500"}`}
                            aria-label="Yes"
                          />
                        ) : (
                          <X className="w-4 h-4 mx-auto text-zinc-700" aria-label="No" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import { POPULAR_TOOLS } from "@/lib/tools";
import { ToolCard } from "@/components/common/ToolCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PopularToolsSection() {
  return (
    <section className="section-py border-t border-white/5" aria-labelledby="popular-tools-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-10 gap-4 flex-wrap"
        >
          <div>
            <span className="badge badge-purple mb-3">Most Used</span>
            <h2 id="popular-tools-heading" className="text-white font-bold">
              Popular Image Tools
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl">
              The tools our users love most — powerful, instant, and completely free.
            </p>
          </div>
          <Link
            href="/tools"
            className="flex items-center gap-1.5 text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors whitespace-nowrap"
          >
            View all 50+ tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POPULAR_TOOLS.map((tool, i) => (
            <ToolCard key={tool.id} {...tool} index={i} variant="featured" />
          ))}
        </div>
      </div>
    </section>
  );
}

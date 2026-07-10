"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import { ToolCard } from "@/components/common/ToolCard";
import { Search } from "lucide-react";

export function AllToolsSection() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = ALL_TOOLS.filter((t) => {
    const matchCat = activeCategory === "all" || t.category === activeCategory;
    const matchQ = !query || t.name.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <section className="section-py border-t border-white/5" aria-labelledby="all-tools-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="badge badge-purple mb-4">Complete Toolkit</span>
          <h2 id="all-tools-heading" className="text-white font-bold mb-4">
            All 50+ Image Tools
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Every tool you&apos;ll ever need for image editing, optimization, and conversion.
          </p>
        </motion.div>

        {/* Search + Category filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" aria-hidden="true" />
            <input
              type="search"
              placeholder="Filter tools…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/8 rounded-lg text-zinc-300 placeholder:text-zinc-600 text-sm focus:outline-none focus:border-purple-500/40 transition-colors"
              aria-label="Filter tools by name"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {TOOL_CATEGORIES.slice(0, 7).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeCategory === cat.id
                    ? "bg-purple-600 text-white"
                    : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/8 border border-white/5"
                }`}
                aria-pressed={activeCategory === cat.id}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tool grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory + query}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="tool-grid"
          >
            {filtered.map((tool, i) => (
              <ToolCard key={tool.id} {...tool} index={i} variant="default" />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-zinc-600">
            <p className="text-lg">No tools found for &quot;{query}&quot;</p>
          </div>
        )}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import { ToolCard } from "@/components/common/ToolCard";
import { SchemaMarkup } from "@/components/common/SchemaMarkup";
import { breadcrumbSchema, webAppSchema } from "@/lib/schema";

export const metadata: Metadata = generateMetadata({
  title: "All Image Tools — 50+ Free Online Image Editing Tools",
  description: "Browse all 50+ free image editing tools including resizer, compressor, converter, background remover, photo editor, AI enhancer, and more. No registration required.",
  path: "/tools",
  keywords: ["image tools", "free image editor tools", "online image tools list"],
});

const SCHEMAS = [
  breadcrumbSchema([{ name: "Home", url: "/" }, { name: "All Tools", url: "/tools" }]),
];

export default function ToolsPage() {
  return (
    <main className="min-h-screen pt-24">
      <SchemaMarkup schema={SCHEMAS} />

      <header className="container-px py-8 border-b border-white/5">
        <h1 className="text-4xl font-bold text-white mb-3">All Image Tools</h1>
        <p className="text-zinc-400 text-lg max-w-2xl">
          50+ free browser-based image editing tools. No registration, no uploads, no limits.
        </p>
      </header>

      <div className="container-px py-10">
        {TOOL_CATEGORIES.slice(1).map((cat) => {
          const catTools = ALL_TOOLS.filter((t) => t.category === cat.id);
          if (!catTools.length) return null;
          return (
            <section key={cat.id} className="mb-12" aria-labelledby={`cat-${cat.id}`}>
              <h2 id={`cat-${cat.id}`} className="text-white font-bold text-xl mb-5 flex items-center gap-2">
                <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-purple-500 to-pink-500 inline-block" />
                {cat.name}
                <span className="text-zinc-600 text-sm font-normal">({catTools.length} tools)</span>
              </h2>
              <div className="tool-grid">
                {catTools.map((tool, i) => (
                  <ToolCard key={tool.id} {...tool} index={i} variant="default" />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

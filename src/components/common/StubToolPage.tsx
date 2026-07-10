"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, Clock } from "lucide-react";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ImageDropzone } from "@/components/common/ImageDropzone";

interface StubToolPageProps {
  toolName: string;
  toolSlug: string;
  description: string;
  longDescription: string;
  features: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string }>;
  badge?: string;
}

export function StubToolPage({
  toolName,
  toolSlug: _toolSlug,
  description,
  longDescription,
  features,
  faqs,
  relatedTools,
  badge,
}: StubToolPageProps) {
  return (
    <article className="min-h-screen pt-20">
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: toolName }]} />
        <div className="mt-4">
          {badge && <span className="badge badge-purple mb-3 inline-flex">{badge}</span>}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{toolName}</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">{description}</p>
        </div>
      </header>

      <div className="container-px py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main tool area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Upload area */}
            <ImageDropzone
              onFileAccepted={() => {}}
              label="Drop your image here to get started"
            />

            {/* Coming soon notice */}
            <div className="glass-card rounded-2xl p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                <Clock className="w-8 h-8 text-purple-400" />
              </div>
              <h2 className="text-white font-bold text-xl mb-2">Full Editor Coming Soon</h2>
              <p className="text-zinc-400 mb-6 max-w-md mx-auto">
                The complete {toolName} interface is under active development.
                Try our other fully functional tools in the meantime.
              </p>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all btn-glow"
              >
                <Sparkles className="w-4 h-4" />
                Browse All Tools
              </Link>
            </div>

            {/* About section */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-white font-bold text-xl mb-3">About {toolName}</h2>
              <p className="text-zinc-400 leading-relaxed">{longDescription}</p>

              <h3 className="text-white font-semibold mt-5 mb-3">Key Features</h3>
              <ul className="space-y-2">
                {features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-zinc-400 text-sm">
                    <span className="text-purple-400 mt-0.5 flex-shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQ */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-white font-bold text-xl mb-4">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {faqs.map((faq, i) => (
                  <div key={i} className="border-b border-white/5 last:border-0 pb-4 last:pb-0">
                    <h3 className="text-white font-medium text-sm mb-1.5">{faq.question}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar — Related Tools */}
          <aside className="lg:col-span-1" aria-label="Related tools">
            <div className="glass-card rounded-2xl p-5 sticky top-20">
              <h3 className="text-white font-semibold mb-4">Related Tools</h3>
              <nav aria-label="Related tools navigation">
                <ul className="space-y-1.5">
                  {relatedTools.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={`/${t.slug}`}
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-purple-500/8 transition-all text-sm"
                      >
                        {t.name}
                        <ArrowRight className="w-3.5 h-3.5 opacity-50" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

const BLOG_POSTS = [
  {
    slug: "how-to-compress-images-without-losing-quality",
    title: "How to Compress Images Without Losing Quality in 2024",
    excerpt: "Learn the best techniques for reducing image file size while maintaining visual quality. We cover lossy vs lossless compression, WebP conversion, and more.",
    category: "Image Optimization",
    readTime: "5 min read",
    date: "Dec 15, 2024",
    color: "#8B5CF6",
    emoji: "🗜️",
  },
  {
    slug: "best-image-formats-for-web",
    title: "PNG vs JPG vs WebP vs AVIF: The Ultimate Web Image Format Guide",
    excerpt: "Choosing the right image format can dramatically impact your website's performance. This guide breaks down every modern format with real benchmarks.",
    category: "Web Performance",
    readTime: "8 min read",
    date: "Dec 10, 2024",
    color: "#EC4899",
    emoji: "🌐",
  },
  {
    slug: "ai-image-enhancement-tools",
    title: "AI Image Enhancement: How Browser-Based AI Is Changing Photo Editing",
    excerpt: "TensorFlow.js and modern browser APIs enable powerful AI image processing without any server. We explore what's possible today.",
    category: "AI Tools",
    readTime: "6 min read",
    date: "Dec 5, 2024",
    color: "#06B6D4",
    emoji: "🤖",
  },
];

export function BlogPreviewSection() {
  return (
    <section className="section-py border-t border-white/5" aria-labelledby="blog-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-10 gap-4 flex-wrap"
        >
          <div>
            <span className="badge badge-purple mb-3">Latest Posts</span>
            <h2 id="blog-heading" className="text-white font-bold">
              Image Editing Tips & Guides
            </h2>
            <p className="text-zinc-400 mt-2">
              Expert guides to help you get the most out of your images.
            </p>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-1.5 text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors whitespace-nowrap"
          >
            View all posts
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BLOG_POSTS.map((post, i) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl overflow-hidden group hover:border-white/10"
            >
              {/* Card top */}
              <div
                className="h-36 flex items-center justify-center text-5xl"
                style={{ background: `linear-gradient(135deg, ${post.color}20, ${post.color}08)` }}
              >
                {post.emoji}
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="badge badge-purple text-[10px]">{post.category}</span>
                  <span className="text-zinc-600 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>

                <h3 className="text-white font-semibold text-sm leading-snug mb-2 group-hover:text-purple-200 transition-colors line-clamp-2">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>

                <p className="text-zinc-600 text-xs leading-relaxed line-clamp-3 mb-4">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-700 text-xs">{post.date}</span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="flex items-center gap-1 text-purple-400 hover:text-purple-300 text-xs transition-colors"
                  >
                    Read more
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { generateMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowRight, Clock, Tag } from "lucide-react";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

export const metadata: Metadata = generateMetadata({
  title: "Blog — Image Editing Tips, Guides & Tutorials",
  description: "Expert guides, tutorials, and tips on image optimization, compression, web performance, AI tools, and photography. Free resources from the PixelForge team.",
  path: "/blog",
  keywords: ["image editing blog", "image optimization guide", "photo tips", "web performance"],
});

const POSTS = [
  { slug: "how-to-compress-images-without-losing-quality", title: "How to Compress Images Without Losing Quality in 2024", excerpt: "Learn the best techniques for reducing image file size while keeping your images looking sharp.", category: "Image Optimization", readTime: "5 min", date: "Dec 15, 2024", emoji: "🗜️" },
  { slug: "best-image-formats-for-web", title: "PNG vs JPG vs WebP vs AVIF: The Complete Guide", excerpt: "Choosing the right image format can dramatically speed up your website.", category: "Web Performance", readTime: "8 min", date: "Dec 10, 2024", emoji: "🌐" },
  { slug: "what-is-webp-format", title: "What is WebP? Why You Should Convert Your Images", excerpt: "WebP delivers 25-35% smaller file sizes than JPG. Here's how to convert all your images.", category: "Image Optimization", readTime: "4 min", date: "Dec 5, 2024", emoji: "⚡" },
  { slug: "how-to-remove-image-background-free", title: "How to Remove Image Background for Free (Browser-Based)", excerpt: "AI background removal now works entirely in your browser — no API key needed.", category: "AI Tools", readTime: "6 min", date: "Nov 28, 2024", emoji: "✂️" },
  { slug: "image-seo-guide", title: "Image SEO: The Complete Guide to Optimizing Images for Google", excerpt: "Alt tags, file names, compression, structured data — everything you need for image SEO.", category: "SEO", readTime: "10 min", date: "Nov 20, 2024", emoji: "🔍" },
  { slug: "photo-editing-tips-for-beginners", title: "Photo Editing Tips for Beginners: Start Here", excerpt: "Master the basics of brightness, contrast, saturation, and composition in 10 minutes.", category: "Photography", readTime: "7 min", date: "Nov 15, 2024", emoji: "📷" },
  { slug: "canva-alternatives-free", title: "10 Best Free Canva Alternatives for 2024", excerpt: "Canva is great, but these free alternatives offer more power for developers and designers.", category: "Tools", readTime: "9 min", date: "Nov 10, 2024", emoji: "🎨" },
  { slug: "how-to-resize-images-for-social-media", title: "The Perfect Image Sizes for Every Social Media Platform in 2024", excerpt: "Instagram, Facebook, Twitter, LinkedIn, TikTok — every size you need in one guide.", category: "Social Media", readTime: "6 min", date: "Nov 5, 2024", emoji: "📱" },
  { slug: "ai-image-enhancement-tools", title: "AI Image Enhancement: How Browser-Based AI Is Changing Photo Editing", excerpt: "TensorFlow.js enables powerful AI image enhancement without any server infrastructure.", category: "AI Tools", readTime: "8 min", date: "Oct 30, 2024", emoji: "🤖" },
  { slug: "how-to-convert-heic-to-jpg", title: "How to Convert HEIC to JPG Online for Free", excerpt: "iPhone photos come in HEIC format. Here's how to convert them to universally compatible JPG.", category: "How-To", readTime: "3 min", date: "Oct 25, 2024", emoji: "📸" },
];

const CATEGORIES = ["All", "Image Optimization", "Web Performance", "AI Tools", "SEO", "Photography", "Social Media", "How-To"];

export default function BlogPage() {
  return (
    <main className="min-h-screen pt-24">
      <header className="container-px py-8 border-b border-white/5">
        <Breadcrumb items={[{ label: "Blog" }]} />
        <div className="mt-4">
          <h1 className="text-4xl font-bold text-white mb-3">Image Editing Blog</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">Tips, tutorials, and guides from the PixelForge team.</p>
        </div>
      </header>

      <div className="container-px py-10">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-8" role="list" aria-label="Blog categories">
          {CATEGORIES.map((cat) => (
            <span key={cat} className="badge badge-purple cursor-pointer hover:bg-purple-500/30 transition-colors" role="listitem">
              {cat}
            </span>
          ))}
        </div>

        {/* Posts grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {POSTS.map((post) => (
            <article key={post.slug} className="glass-card rounded-2xl overflow-hidden group hover:border-white/10">
              <div className="h-40 flex items-center justify-center text-5xl bg-gradient-to-br from-purple-500/10 to-pink-500/5">
                {post.emoji}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="badge badge-purple text-[10px]">
                    <Tag className="w-2.5 h-2.5" />
                    {post.category}
                  </span>
                  <span className="text-zinc-600 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.readTime} read
                  </span>
                </div>
                <h2 className="text-white font-semibold text-sm leading-snug mb-2 group-hover:text-purple-200 transition-colors">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="text-zinc-600 text-xs leading-relaxed mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between">
                  <time className="text-zinc-700 text-xs" dateTime={post.date}>{post.date}</time>
                  <Link href={`/blog/${post.slug}`}
                    className="flex items-center gap-1 text-purple-400 hover:text-purple-300 text-xs transition-colors">
                    Read more <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

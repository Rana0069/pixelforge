import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Clock, Tag, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

const BLOG_POSTS: Record<string, {
  title: string; category: string; date: string; readTime: string;
  author: string; content: string; emoji: string;
}> = {
  "how-to-compress-images-without-losing-quality": {
    title: "How to Compress Images Without Losing Quality in 2024",
    category: "Image Optimization", date: "December 15, 2024", readTime: "5 min",
    author: "PixelForge Team", emoji: "🗜️",
    content: `
Image compression is one of the most impactful things you can do for your website's performance. 
Large unoptimized images are the number one cause of slow page load times.

## What is Image Compression?

Image compression reduces the file size of an image by removing unnecessary data. 
There are two main types:

**Lossy Compression** removes some image data permanently. The human eye often can't tell the difference 
at 80-90% quality settings, but file sizes can be reduced by 60-80%.

**Lossless Compression** removes redundant data without any quality loss. 
File size reductions are more modest (20-40%) but quality is perfectly preserved.

## Best Practices for Image Compression

1. **Use WebP format** — WebP offers 25-35% better compression than JPG at the same quality
2. **Set quality to 80-85%** — This sweet spot gives great quality with major file size savings
3. **Match dimensions to display size** — Don't serve a 4000px image in a 400px container
4. **Use AVIF for modern browsers** — AVIF achieves even better compression than WebP
5. **Compress before uploading** — Use PixelForge's Image Compressor before putting images on your site

## How to Compress Images with PixelForge

1. Go to [PixelForge Image Compressor](/image-compressor)
2. Upload your image by dragging and dropping
3. Choose "Lossy" mode for photos, "Lossless" for graphics with text or logos
4. Adjust the quality slider (80% is a great default)
5. Preview the before/after comparison
6. Click Download to save your optimized image

That's it! All processing happens right in your browser — nothing is uploaded to any server.
    `,
  },
  "best-image-formats-for-web": {
    title: "PNG vs JPG vs WebP vs AVIF: The Complete Web Image Format Guide",
    category: "Web Performance", date: "December 10, 2024", readTime: "8 min",
    author: "PixelForge Team", emoji: "🌐",
    content: `
Choosing the right image format is crucial for web performance. 
Here's a comprehensive breakdown of every modern image format.

## PNG — Portable Network Graphics

**Best for:** Logos, icons, screenshots, images with text, anything needing transparency

- Lossless compression (no quality loss)
- Supports full transparency (alpha channel)
- Larger file sizes than JPG for photos
- Universal browser support

## JPG/JPEG — Joint Photographic Experts Group

**Best for:** Photographs, complex images with many colors

- Lossy compression (some quality loss)
- No transparency support
- 60-80% smaller than PNG for photos
- Universal browser support

## WebP — Web Picture format (Google)

**Best for:** All web images — replaces both PNG and JPG

- 25-35% smaller than JPG at equal quality
- Supports transparency like PNG
- 95%+ browser support (IE excluded)
- **Recommended for all new web projects**

## AVIF — AV1 Image File Format

**Best for:** Next-gen compression where maximum quality/size ratio matters

- 50% smaller than JPG at equal quality
- Better quality than WebP at same file size
- Growing browser support (Chrome, Firefox, Safari 16+)

## Quick Decision Guide

| Use Case | Recommended Format |
|----------|-------------------|
| Photograph | WebP (JPG fallback) |
| Logo/Icon | WebP or SVG |
| Screenshot | WebP or PNG |
| Animation | WebP or GIF |
| Print | TIFF or PNG |

## Converting Formats with PixelForge

You can convert any image to WebP, AVIF, PNG, JPG, or any other format using our 
[free Image Converter](/image-converter). It works entirely in your browser — no uploads needed.
    `,
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS[slug];
  if (!post) return {};
  return {
    title: post.title,
    description: `${post.title} — ${post.category} guide from PixelForge`,
    alternates: { canonical: `https://pixelforge.app/blog/${slug}` },
    openGraph: { title: post.title, type: "article" },
  };
}

export function generateStaticParams() {
  return Object.keys(BLOG_POSTS).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_POSTS[slug];
  if (!post) notFound();

  const sections = post.content.trim().split("\n\n");

  return (
    <main className="min-h-screen pt-24">
      <header className="container-px py-8 border-b border-white/5 max-w-4xl mx-auto">
        <Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="badge badge-purple">
              <Tag className="w-3 h-3" />
              {post.category}
            </span>
            <span className="text-zinc-600 text-sm flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime} read
            </span>
            <time className="text-zinc-600 text-sm">{post.date}</time>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
            {post.emoji} {post.title}
          </h1>
          <p className="text-zinc-500 text-sm">By {post.author}</p>
        </div>
      </header>

      <article className="container-px py-10 max-w-4xl mx-auto">
        <div className="glass-card rounded-2xl p-8 prose prose-invert max-w-none">
          {sections.map((section, i) => {
            if (section.startsWith("## ")) {
              return <h2 key={i} className="text-white font-bold text-xl mt-8 mb-3">{section.slice(3)}</h2>;
            }
            if (section.startsWith("**")) {
              return <p key={i} className="text-zinc-300 leading-relaxed mb-4" dangerouslySetInnerHTML={{ __html: section.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />;
            }
            if (section.startsWith("| ")) {
              return (
                <div key={i} className="overflow-x-auto my-6">
                  <table className="w-full text-sm">
                    <tbody>
                      {section.split("\n").filter(r => !r.startsWith("|-")).map((row, j) => (
                        <tr key={j} className={j === 0 ? "border-b border-white/10" : ""}>
                          {row.split("|").filter(c => c.trim()).map((cell, k) => (
                            j === 0
                              ? <th key={k} className="text-left px-3 py-2 text-white font-semibold">{cell.trim()}</th>
                              : <td key={k} className="px-3 py-2 text-zinc-400">{cell.trim()}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            if (section.includes("\n-")) {
              const [intro, ...items] = section.split("\n-");
              return (
                <div key={i} className="mb-4">
                  {intro && <p className="text-zinc-400 mb-2">{intro}</p>}
                  <ul className="space-y-1.5">
                    {items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-zinc-400 text-sm">
                        <span className="text-purple-400 mt-0.5">•</span>
                        <span dangerouslySetInnerHTML={{ __html: item.trim().replace(/\*\*(.*?)\*\*/g, "<strong class='text-white'>$1</strong>").replace(/\[(.*?)\]\((.*?)\)/g, "<a href='$2' class='text-purple-400 hover:text-purple-300'>$1</a>") }} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            return (
              <p key={i} className="text-zinc-400 leading-relaxed mb-4"
                dangerouslySetInnerHTML={{ __html: section.replace(/\*\*(.*?)\*\*/g, "<strong class='text-white'>$1</strong>").replace(/\[(.*?)\]\((.*?)\)/g, "<a href='$2' class='text-purple-400 hover:text-purple-300'>$1</a>") }}
              />
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-8 glass-card rounded-2xl p-6 text-center">
          <p className="text-white font-semibold mb-2">Ready to optimize your images?</p>
          <p className="text-zinc-400 text-sm mb-4">Use PixelForge&apos;s free tools — no uploads, no registration.</p>
          <Link href="/tools"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all btn-glow">
            Try All 50+ Tools Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Nav */}
        <div className="mt-6 flex justify-between">
          <Link href="/blog" className="flex items-center gap-2 text-zinc-500 hover:text-purple-400 text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </div>
      </article>
    </main>
  );
}

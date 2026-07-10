"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Frontend Developer",
    avatar: "SC",
    rating: 5,
    text: "PixelForge replaced TinyPNG and iLoveIMG for me. Having 50 tools in one tab is a game changer. The compression quality is exceptional.",
    color: "#8B5CF6",
  },
  {
    name: "Marcus Johnson",
    role: "Graphic Designer",
    avatar: "MJ",
    rating: 5,
    text: "The background remover is incredibly accurate — better than most paid tools I've used. And it's completely free! Blown away.",
    color: "#EC4899",
  },
  {
    name: "Priya Patel",
    role: "Social Media Manager",
    avatar: "PP",
    rating: 5,
    text: "Social media resize tool saves me hours every week. I just drag my image in and get all the sizes I need instantly. Love it!",
    color: "#06B6D4",
  },
  {
    name: "Tom Weber",
    role: "Photographer",
    avatar: "TW",
    rating: 5,
    text: "The EXIF remover and batch compressor are perfect for my workflow. Images stay in my browser — I trust this tool completely.",
    color: "#10B981",
  },
  {
    name: "Aisha Okonkwo",
    role: "Web Developer",
    avatar: "AO",
    rating: 5,
    text: "Converting to WebP has never been this easy. I run all my project images through PixelForge before deploying. Super fast.",
    color: "#F59E0B",
  },
  {
    name: "Lucas Ferreira",
    role: "Content Creator",
    avatar: "LF",
    rating: 5,
    text: "The meme generator and thumbnail maker are my favorites! Clean UI, no ads, no watermarks. This is how free tools should be.",
    color: "#8B5CF6",
  },
];

export function TestimonialsSection() {
  return (
    <section className="section-py border-t border-white/5 overflow-hidden" aria-labelledby="testimonials-heading">
      <div className="container-px">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="badge badge-purple mb-4">Testimonials</span>
          <h2 id="testimonials-heading" className="text-white font-bold mb-4">
            Loved by Creators Worldwide
          </h2>
          <p className="text-zinc-400">
            Join 2.5 million+ users who trust PixelForge for their image editing needs.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.article
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card rounded-2xl p-6"
            >
              {/* Stars */}
              <div className="flex items-center gap-0.5 mb-4" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" aria-hidden="true" />
                ))}
              </div>

              <blockquote>
                <p className="text-zinc-300 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
              </blockquote>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}88)` }}
                  aria-hidden="true"
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <p className="text-zinc-600 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

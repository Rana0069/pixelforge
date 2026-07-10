"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import * as LucideIcons from "lucide-react";
import React from "react";

interface ToolCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  color?: string;
  popular?: boolean;
  category?: string;
  index?: number;
  variant?: "default" | "compact" | "featured";
}

function DynamicIcon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Icon = (LucideIcons as unknown as Record<string, LucideIcon>)[name];
  if (!Icon) return <Sparkles className={className} style={style} />;
  return <Icon className={className} style={style} />;
}

export function ToolCard({
  id,
  name,
  description,
  icon,
  color = "#8B5CF6",
  popular = false,
  index = 0,
  variant = "default",
}: ToolCardProps) {
  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.05 }}
      >
        <Link
          href={`/${id}`}
          className={cn(
            "flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/2",
            "hover:border-purple-500/20 hover:bg-purple-500/5 transition-all group"
          )}
          aria-label={`${name} tool`}
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20`, border: `1px solid ${color}30` }}
          >
            <DynamicIcon name={icon} className="w-4 h-4" style={{ color }} />
          </div>
          <span className="text-zinc-300 group-hover:text-white text-sm font-medium transition-colors truncate">
            {name}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-purple-400 ml-auto flex-shrink-0 transition-colors" />
        </Link>
      </motion.div>
    );
  }

  if (variant === "featured") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.08, duration: 0.5 }}
        whileHover={{ y: -4 }}
      >
        <Link
          href={`/${id}`}
          className="relative block glass-card p-6 rounded-2xl overflow-hidden group"
          aria-label={`${name} — ${description}`}
        >
          {/* Background glow */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background: `radial-gradient(ellipse at top left, ${color}15 0%, transparent 60%)`,
            }}
          />

          {/* Popular badge */}
          {popular && (
            <span className="absolute top-3 right-3 badge badge-purple text-xs">
              <Sparkles className="w-2.5 h-2.5" />
              Popular
            </span>
          )}

          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110"
            style={{ background: `${color}20`, border: `1px solid ${color}35` }}
          >
            <DynamicIcon name={icon} className="w-5.5 h-5.5" style={{ color }} />
          </div>

          <h3 className="text-white font-semibold mb-2 group-hover:text-purple-200 transition-colors">
            {name}
          </h3>
          <p className="text-zinc-500 text-sm leading-relaxed line-clamp-2">{description}</p>

          <div className="mt-4 flex items-center gap-1 text-purple-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            Try Now
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </motion.div>
    );
  }

  // default
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -3 }}
    >
      <Link
        href={`/${id}`}
        className="relative flex flex-col glass-card p-5 rounded-xl overflow-hidden group"
        aria-label={`${name} — ${description}`}
      >
        {popular && (
          <span className="absolute top-3 right-3 badge badge-purple text-[10px]">Popular</span>
        )}

        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
          style={{ background: `${color}18`, border: `1px solid ${color}25` }}
        >
          <DynamicIcon name={icon} className="w-5 h-5" style={{ color }} />
        </div>

        <span className="text-zinc-200 font-semibold text-sm mb-1 group-hover:text-white transition-colors">
          {name}
        </span>
        <p className="text-zinc-600 text-xs leading-relaxed line-clamp-2">{description}</p>
      </Link>
    </motion.div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const STATS = [
  { value: 2500000, suffix: "+", label: "Images Processed", prefix: "" },
  { value: 50, suffix: "+", label: "Free Tools", prefix: "" },
  { value: 100, suffix: "%", label: "Browser-Side Privacy", prefix: "" },
  { value: 4.9, suffix: "★", label: "User Rating", prefix: "" },
];

function AnimatedCounter({
  value,
  suffix,
  prefix,
  decimals = 0,
}: {
  value: number;
  suffix: string;
  prefix: string;
  decimals?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = 0;
    const end = value;
    const duration = 2000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(start + (end - start) * eased);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [inView, value]);

  const display =
    value >= 1000000
      ? `${(count / 1000000).toFixed(1)}M`
      : value >= 1000
      ? `${(count / 1000).toFixed(0)}K`
      : count.toFixed(decimals);

  return (
    <span ref={ref} aria-label={`${prefix}${value}${suffix}`}>
      {prefix}{display}{suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section className="section-py border-t border-white/5 relative overflow-hidden" aria-label="Statistics">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5 pointer-events-none" aria-hidden="true" />

      <div className="container-px">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center glass-card rounded-2xl p-6"
            >
              <p className="stat-number mb-2">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  prefix={stat.prefix}
                  decimals={stat.value === 4.9 ? 1 : 0}
                />
              </p>
              <p className="text-zinc-500 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

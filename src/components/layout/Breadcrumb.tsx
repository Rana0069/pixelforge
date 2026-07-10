"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  const allItems = [{ label: "Home", href: "/" }, ...items];

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center gap-1 text-sm", className)}
    >
      <ol className="flex items-center gap-1 flex-wrap" role="list">
        {allItems.map((item, i) => {
          const isLast = i === allItems.length - 1;
          return (
            <li key={i} className="flex items-center gap-1" role="listitem">
              {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />}
              {isLast ? (
                <span className="text-zinc-400" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href || "/"}
                  className="text-zinc-500 hover:text-purple-400 transition-colors flex items-center gap-1"
                >
                  {i === 0 && <Home className="w-3.5 h-3.5" aria-hidden="true" />}
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

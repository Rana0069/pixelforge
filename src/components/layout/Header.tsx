"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, Search, Menu, X, ChevronDown, Sparkles,
  Image as ImageIcon, Download, Star
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Tools",
    href: "/tools",
    children: [
      { label: "Image Resizer", href: "/image-resizer", icon: "📐" },
      { label: "Image Compressor", href: "/image-compressor", icon: "🗜️" },
      { label: "Image Converter", href: "/image-converter", icon: "🔄" },
      { label: "Background Remover", href: "/background-remover", icon: "✂️" },
      { label: "Photo Editor", href: "/photo-editor", icon: "🎨" },
      { label: "Image Cropper", href: "/image-cropper", icon: "✂" },
      { label: "Image Filters", href: "/image-filters", icon: "🌈" },
      { label: "All Tools →", href: "/tools", icon: "🛠️" },
    ],
  },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-[#09090B]/90 backdrop-blur-xl border-b border-purple-500/10 shadow-lg shadow-purple-500/5"
            : "bg-transparent"
        }`}
        role="banner"
      >
        <nav
          className="container-px flex items-center justify-between h-16"
          aria-label="Main navigation"
        >
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
            aria-label="PixelForge Home"
          >
            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/60 transition-shadow">
              <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-poppins font-bold text-xl text-white">
              Pixel<span className="gradient-text">Forge</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <ul className="hidden md:flex items-center gap-1" role="menubar">
            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="relative" role="none">
                {item.children ? (
                  <button
                    className="nav-link flex items-center gap-1 text-zinc-400 hover:text-white"
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                    aria-haspopup="true"
                    aria-expanded={openDropdown === item.label}
                    role="menuitem"
                  >
                    {item.label}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        openDropdown === item.label ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                ) : (
                  <Link href={item.href} className="nav-link text-zinc-400 hover:text-white" role="menuitem">
                    {item.label}
                  </Link>
                )}

                {/* Dropdown */}
                {item.children && (
                  <AnimatePresence>
                    {openDropdown === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-2 w-56 glass-card p-2 rounded-xl shadow-xl shadow-black/50"
                        onMouseEnter={() => setOpenDropdown(item.label)}
                        onMouseLeave={() => setOpenDropdown(null)}
                        role="menu"
                      >
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-purple-500/10 transition-all text-sm"
                            role="menuitem"
                          >
                            <span className="text-base">{child.icon}</span>
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Search trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-purple-500/30 transition-all text-sm"
              aria-label="Search tools (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Search tools…</span>
              <kbd className="hidden lg:inline text-xs bg-white/10 rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
            </button>

            {/* Mobile search */}
            <button
              onClick={() => setSearchOpen(true)}
              className="sm:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              aria-label="Search"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            {/* CTA */}
            <Link
              href="/tools"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-all btn-glow"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Try Free
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#09090B]/95 backdrop-blur-xl border-b border-purple-500/10"
            >
              <nav className="container-px py-4 space-y-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => (
                  <div key={item.label}>
                    <Link
                      href={item.href}
                      className="block px-3 py-2.5 rounded-lg text-zinc-300 hover:text-white hover:bg-purple-500/10 transition-all font-medium"
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="ml-4 mt-1 space-y-0.5">
                        {item.children.slice(0, 6).map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/5 transition-all text-sm"
                            onClick={() => setMobileOpen(false)}
                          >
                            <span>{child.icon}</span>
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-2 border-t border-white/5">
                  <Link
                    href="/tools"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-purple-600 text-white font-medium transition-all"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Sparkles className="w-4 h-4" />
                    Try All Tools Free
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
            onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}
            role="dialog"
            aria-label="Search"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="w-full max-w-xl glass-card rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                <Search className="w-5 h-5 text-zinc-400 flex-shrink-0" />
                <input
                  autoFocus
                  type="search"
                  placeholder="Search tools… e.g. resize, convert, compress"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-white placeholder:text-zinc-500 outline-none text-sm"
                  aria-label="Search tools"
                />
                <button onClick={() => setSearchOpen(false)} className="text-zinc-500 hover:text-white text-xs border border-white/10 rounded px-1.5 py-0.5">
                  ESC
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto">
                {["Image Resizer", "Image Compressor", "Background Remover", "Image Converter", "Photo Editor", "Image Cropper", "Convert to WebP", "QR Code Generator"]
                  .filter((t) => !searchQuery || t.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((tool) => (
                    <Link
                      key={tool}
                      href={`/${tool.toLowerCase().replace(/ /g, "-")}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-purple-500/10 text-zinc-300 hover:text-white transition-all text-sm"
                      onClick={() => setSearchOpen(false)}
                    >
                      <ImageIcon className="w-4 h-4 text-purple-400" />
                      {tool}
                    </Link>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

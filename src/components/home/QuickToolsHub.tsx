"use client";

import { useState, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { SharedImageProvider, useSharedImage } from "@/context/SharedImageContext";
import {
  Upload,
  Sparkles,
  ArrowRight,
  Maximize2,
  Minimize2,
  Scissors,
  RefreshCw,
  Palette,
  FileImage,
  ArrowDownUp,
  RotateCcw,
  X,
  Zap,
  Image as ImageIcon,
  Eraser,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

// ─── Lazy-load tool components for code splitting ───
const ImageResizerTool = lazy(() =>
  import("@/components/tools/ImageResizerTool").then((m) => ({ default: m.ImageResizerTool }))
);
const ImageCompressorTool = lazy(() =>
  import("@/components/tools/ImageCompressorTool").then((m) => ({ default: m.ImageCompressorTool }))
);
const ImageConverterTool = lazy(() =>
  import("@/components/tools/ImageConverterTool").then((m) => ({ default: m.ImageConverterTool }))
);
const ImageCropperTool = lazy(() =>
  import("@/components/tools/ImageCropperTool").then((m) => ({ default: m.ImageCropperTool }))
);
const BackgroundRemoverTool = lazy(() =>
  import("@/components/tools/BackgroundRemoverTool").then((m) => ({ default: m.BackgroundRemoverTool }))
);
const RotateFlipTool = lazy(() =>
  import("@/components/tools/RotateFlipTool").then((m) => ({ default: m.RotateFlipTool }))
);
const WatermarkTool = lazy(() =>
  import("@/components/tools/WatermarkTool").then((m) => ({ default: m.WatermarkTool }))
);
const EXIFRemoverTool = lazy(() =>
  import("@/components/tools/EXIFRemoverTool").then((m) => ({ default: m.EXIFRemoverTool }))
);

// ─── Tool definition ───
type ToolId =
  | "resize"
  | "compress"
  | "convert"
  | "crop"
  | "remove-bg"
  | "rotate"
  | "watermark"
  | "exif";

interface ToolDef {
  id: ToolId;
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: string; // tailwind ring/border color
  href: string;  // fallback link to full page
}

const TOOLS: ToolDef[] = [
  {
    id: "resize",
    label: "Resize",
    desc: "Change dimensions",
    icon: <Maximize2 className="w-5 h-5" />,
    color: "purple",
    href: "/image-resizer",
  },
  {
    id: "compress",
    label: "Compress",
    desc: "Reduce file size",
    icon: <Minimize2 className="w-5 h-5" />,
    color: "green",
    href: "/image-compressor",
  },
  {
    id: "convert",
    label: "Convert",
    desc: "Change format",
    icon: <RefreshCw className="w-5 h-5" />,
    color: "blue",
    href: "/image-converter",
  },
  {
    id: "crop",
    label: "Crop",
    desc: "Trim & cut",
    icon: <Scissors className="w-5 h-5" />,
    color: "amber",
    href: "/image-cropper",
  },
  {
    id: "remove-bg",
    label: "Remove BG",
    desc: "AI background removal",
    icon: <Eraser className="w-5 h-5" />,
    color: "fuchsia",
    href: "/background-remover",
  },
  {
    id: "rotate",
    label: "Rotate / Flip",
    desc: "Rotate & mirror",
    icon: <RotateCcw className="w-5 h-5" />,
    color: "cyan",
    href: "/image-rotate",
  },
  {
    id: "watermark",
    label: "Watermark",
    desc: "Add text or image",
    icon: <SlidersHorizontal className="w-5 h-5" />,
    color: "rose",
    href: "/add-watermark",
  },
  {
    id: "exif",
    label: "Remove EXIF",
    desc: "Strip metadata",
    icon: <FileImage className="w-5 h-5" />,
    color: "orange",
    href: "/exif-remover",
  },
];

// ─── Color mapping for Tailwind classes ───
const COLOR_MAP: Record<string, { border: string; bg: string; text: string; ring: string; glow: string }> = {
  purple: { border: "border-purple-500/40", bg: "bg-purple-500/15", text: "text-purple-400", ring: "ring-purple-500/50", glow: "shadow-purple-500/20" },
  green:  { border: "border-green-500/40",  bg: "bg-green-500/15",  text: "text-green-400",  ring: "ring-green-500/50",  glow: "shadow-green-500/20" },
  blue:   { border: "border-blue-500/40",   bg: "bg-blue-500/15",   text: "text-blue-400",   ring: "ring-blue-500/50",   glow: "shadow-blue-500/20" },
  amber:  { border: "border-amber-500/40",  bg: "bg-amber-500/15",  text: "text-amber-400",  ring: "ring-amber-500/50",  glow: "shadow-amber-500/20" },
  fuchsia:{ border: "border-fuchsia-500/40", bg: "bg-fuchsia-500/15", text: "text-fuchsia-400", ring: "ring-fuchsia-500/50", glow: "shadow-fuchsia-500/20" },
  cyan:   { border: "border-cyan-500/40",   bg: "bg-cyan-500/15",   text: "text-cyan-400",   ring: "ring-cyan-500/50",   glow: "shadow-cyan-500/20" },
  rose:   { border: "border-rose-500/40",   bg: "bg-rose-500/15",   text: "text-rose-400",   ring: "ring-rose-500/50",   glow: "shadow-rose-500/20" },
  orange: { border: "border-orange-500/40", bg: "bg-orange-500/15", text: "text-orange-400", ring: "ring-orange-500/50", glow: "shadow-orange-500/20" },
};

// ─── Loader spinner ───
function ToolLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center animate-pulse">
          <Sparkles className="w-5 h-5 text-purple-400" />
        </div>
        <p className="text-zinc-500 text-sm">Loading tool…</p>
      </div>
    </div>
  );
}

export function QuickToolsHub() {
  return (
    <SharedImageProvider>
      <QuickToolsHubInner />
    </SharedImageProvider>
  );
}

function QuickToolsHubInner() {
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const { setSharedFile } = useSharedImage();

  const onDrop = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        // Store the file in shared context so tools can pick it up
        const url = URL.createObjectURL(files[0]);
        sessionStorage.setItem("pf-upload-url", url);
        sessionStorage.setItem("pf-upload-name", files[0].name);
        setSharedFile(files[0]);

        // If no tool selected yet, default to resize
        if (!activeTool) {
          setActiveTool("resize");
        }
      }
    },
    [activeTool, setSharedFile]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".bmp"] },
    maxSize: 50 * 1024 * 1024,
    multiple: false,
    noClick: true,
  });

  const selectTool = (id: ToolId) => {
    setActiveTool(id);
  };

  const clearTool = () => {
    setActiveTool(null);
  };

  const activeToolDef = TOOLS.find((t) => t.id === activeTool);

  // ─── Render the active tool component ───
  const renderTool = () => {
    switch (activeTool) {
      case "resize":      return <ImageResizerTool />;
      case "compress":    return <ImageCompressorTool />;
      case "convert":     return <ImageConverterTool />;
      case "crop":        return <ImageCropperTool />;
      case "remove-bg":   return <BackgroundRemoverTool />;
      case "rotate":      return <RotateFlipTool />;
      case "watermark":   return <WatermarkTool />;
      case "exif":        return <EXIFRemoverTool />;
      default:            return null;
    }
  };

  return (
    <section className="relative" id="quick-tools">
      <AnimatePresence mode="wait">
        {!activeTool ? (
          // ─── UPLOAD HUB: Dropzone in center, tools surrounding it ───
          <motion.div
            key="hub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }}
          >
            {/* Tools grid — arranged around the upload box */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
              {TOOLS.map((tool, i) => {
                const c = COLOR_MAP[tool.color];
                return (
                  <motion.button
                    key={tool.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                    onClick={() => selectTool(tool.id)}
                    className={`group relative flex items-center gap-3 p-4 rounded-2xl border ${c.border} bg-white/[0.02] hover:${c.bg} transition-all duration-200 text-left hover:shadow-lg ${c.glow}`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center ${c.text} group-hover:scale-110 transition-transform`}>
                      {tool.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-medium text-sm truncate">{tool.label}</p>
                      <p className="text-zinc-500 text-xs truncate">{tool.desc}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Central upload zone */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
            >
              <div
                {...getRootProps()}
                className={`relative rounded-2xl border-2 border-dashed p-8 sm:p-10 transition-all cursor-default ${
                  isDragActive
                    ? "border-purple-400 bg-purple-500/10"
                    : "border-purple-500/20 bg-purple-500/[0.03] hover:border-purple-500/35 hover:bg-purple-500/[0.06]"
                }`}
                aria-label="Drop zone for images"
              >
                <input {...getInputProps()} />

                {isDragActive ? (
                  <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center animate-pulse-glow">
                      <Upload className="w-8 h-8 text-purple-400" />
                    </div>
                    <p className="text-purple-300 font-semibold text-lg">Drop to start editing!</p>
                  </motion.div>
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <Upload className="w-7 h-7 text-zinc-400" />
                    </div>
                    <p className="text-white font-semibold text-lg mb-1.5">
                      Drop an image or pick a tool above
                    </p>
                    <p className="text-zinc-500 text-sm mb-4">
                      PNG, JPG, WEBP, GIF, SVG, AVIF supported — up to 50 MB
                    </p>
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition-all btn-glow cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Browse Files
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => e.target.files && onDrop(Array.from(e.target.files))}
                        aria-label="Upload image file"
                      />
                    </label>
                  </div>
                )}
              </div>
            </motion.div>

            {/* All tools link */}
            <div className="flex justify-center mt-5">
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 transition-all"
              >
                View all 50+ tools
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        ) : (
          // ─── ACTIVE TOOL VIEW ───
          <motion.div
            key={`tool-${activeTool}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Tool header bar */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                {activeToolDef && (
                  <div className={`w-9 h-9 rounded-xl ${COLOR_MAP[activeToolDef.color].bg} ${COLOR_MAP[activeToolDef.color].border} border flex items-center justify-center ${COLOR_MAP[activeToolDef.color].text}`}>
                    {activeToolDef.icon}
                  </div>
                )}
                <div>
                  <h3 className="text-white font-semibold text-lg leading-tight">{activeToolDef?.label}</h3>
                  <p className="text-zinc-500 text-xs">{activeToolDef?.desc}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeToolDef && (
                  <Link
                    href={activeToolDef.href}
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all border border-white/5"
                  >
                    <Maximize2 className="w-3 h-3" />
                    Full Page
                  </Link>
                )}
                <button
                  onClick={clearTool}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all border border-white/5"
                >
                  <X className="w-3 h-3" />
                  Close
                </button>
              </div>
            </div>

            {/* Quick-switch tool tabs */}
            <div className="flex flex-wrap gap-1.5 mb-5 pb-4 border-b border-white/5">
              {TOOLS.map((tool) => {
                const isActive = tool.id === activeTool;
                const c = COLOR_MAP[tool.color];
                return (
                  <button
                    key={tool.id}
                    onClick={() => selectTool(tool.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                      isActive
                        ? `${c.border} ${c.bg} text-white`
                        : "border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    <span className={isActive ? c.text : ""}>{tool.icon}</span>
                    <span className="hidden sm:inline">{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tool component */}
            <Suspense fallback={<ToolLoader />}>
              {renderTool()}
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

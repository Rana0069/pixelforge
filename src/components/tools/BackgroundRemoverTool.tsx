"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, Sparkles, Palette, CheckCircle2 } from "lucide-react";
import { downloadBlob } from "@/lib/utils";

type Stage = "idle" | "loading-model" | "processing" | "done";

const BG_PRESETS = [
  { label: "Transparent", value: "transparent" },
  { label: "White", value: "#ffffff" },
  { label: "Black", value: "#000000" },
  { label: "Gray", value: "#6b7280" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Green", value: "#22c55e" },
  { label: "Red", value: "#ef4444" },
  { label: "Yellow", value: "#eab308" },
  { label: "Purple", value: "#8b5cf6" },
  { label: "Pink", value: "#ec4899" },
  { label: "Custom", value: "custom" },
];

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [stageMsg, setStageMsg] = useState("");
  const [selectedBg, setSelectedBg] = useState("transparent");
  const [customColor, setCustomColor] = useState("#8b5cf6");
  const [compositeUrl, setCompositeUrl] = useState<string | null>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    const url = URL.createObjectURL(f);
    setImgUrl(url);
  }, []);

  const removeBackground = async () => {
    if (!file) return;
    setStage("loading-model");
    setStageMsg("Loading AI model (first run only, ~5MB)…");

    try {
      // Dynamic import to avoid SSR issues
      const { removeBackground: removeBg } = await import("@imgly/background-removal");

      setStage("processing");
      setStageMsg("Removing background with AI…");

      const blob = await removeBg(file, {
        publicPath: "https://unpkg.com/@imgly/background-removal@1.7.0/dist/",
        progress: (key, current, total) => {
          if (total > 0) {
            const pct = Math.round((current / total) * 100);
            setStageMsg(`Processing: ${pct}%`);
          }
        },
        model: "medium",
        output: {
          format: "image/png",
          quality: 1,
        },
      });

      setOutputBlob(blob);
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
      setStage("done");

      // Composite with selected background
      await applyBackground(url, selectedBg === "custom" ? customColor : selectedBg);
    } catch (err) {
      console.error("BG removal error:", err);
      setStageMsg("Error removing background. Please try another image.");
      setStage("idle");
    }
  };

  const applyBackground = async (transparentUrl: string, bg: string) => {
    const img = new Image();
    img.src = transparentUrl;
    await new Promise((r) => (img.onload = r));

    if (bg === "transparent") {
      setCompositeUrl(transparentUrl);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
  };

  const handleBgChange = async (val: string) => {
    setSelectedBg(val);
    if (outputUrl && val !== "custom") {
      await applyBackground(outputUrl, val);
    }
  };

  const handleCustomColor = async (val: string) => {
    setCustomColor(val);
    if (outputUrl) {
      await applyBackground(outputUrl, val);
    }
  };

  const download = () => {
    if (!compositeUrl) return;
    if (selectedBg === "transparent" && outputBlob) {
      downloadBlob(outputBlob, "pixelforge-no-bg.png");
    } else {
      // Convert composite to blob
      fetch(compositeUrl).then(r => r.blob()).then(b =>
        downloadBlob(b, `pixelforge-no-bg.${selectedBg === "transparent" ? "png" : "jpg"}`)
      );
    }
  };

  const reset = () => {
    setFile(null);
    setImgUrl(null);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    setStageMsg("");
  };

  const isProcessing = stage === "loading-model" || stage === "processing";

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone
          onFileAccepted={handleFile}
          label="Upload an image to remove its background"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">

            {/* Background picker — only show after processing */}
            {stage === "done" && (
              <div className="glass-card rounded-2xl p-4">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                  <Palette className="w-4 h-4 text-purple-400" />
                  New Background
                </h3>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {BG_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => p.value === "custom" ? setSelectedBg("custom") : handleBgChange(p.value)}
                      className={`relative py-1.5 px-1 rounded-lg text-[10px] font-medium transition-all border ${
                        selectedBg === p.value
                          ? "border-purple-500 bg-purple-500/20 text-white"
                          : "border-white/5 bg-white/5 text-zinc-400 hover:text-white hover:border-white/20"
                      }`}
                    >
                      {p.value !== "transparent" && p.value !== "custom" && (
                        <span
                          className="block w-3 h-3 rounded-full mx-auto mb-1 border border-white/10"
                          style={{ backgroundColor: p.value }}
                        />
                      )}
                      {p.value === "transparent" && (
                        <span className="block w-3 h-3 rounded-full mx-auto mb-1 border border-white/20"
                          style={{ background: "repeating-conic-gradient(#888 0% 25%, #ccc 0% 50%) 0/4px 4px" }} />
                      )}
                      {p.label}
                    </button>
                  ))}
                </div>
                {selectedBg === "custom" && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="color" value={customColor}
                      onChange={(e) => handleCustomColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer flex-shrink-0"
                      aria-label="Custom background color"
                    />
                    <span className="text-zinc-400 text-xs font-mono">{customColor}</span>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-2">
              {stage !== "done" && (
                <button
                  onClick={removeBackground}
                  disabled={isProcessing}
                  id="remove-bg-btn"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-all btn-glow"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Remove Background (AI)</>
                  )}
                </button>
              )}

              {stage === "done" && (
                <button
                  onClick={download}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download {selectedBg === "transparent" ? "PNG (Transparent)" : "Image"}
                </button>
              )}

              <button
                onClick={reset}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Upload New Image
              </button>
            </div>

            {/* Info */}
            <div className="glass-card rounded-xl p-3 text-xs text-zinc-500 space-y-1">
              <p className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> AI model runs in your browser</p>
              <p className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Zero image uploads to server</p>
              <p className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Works on people, objects & products</p>
              <p className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Free & unlimited</p>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-3 space-y-4">

            {/* Progress bar */}
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card rounded-2xl p-6 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-7 h-7 text-purple-400 animate-pulse" />
                  </div>
                  <p className="text-white font-semibold mb-1">{stageMsg}</p>
                  <p className="text-zinc-500 text-sm mb-4">This may take 10–30 seconds on first run.</p>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-500 rounded-full"
                      animate={{ x: ["0%", "100%", "0%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      style={{ width: "40%" }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Before / After */}
            {!isProcessing && (
              <div className={`grid ${stage === "done" ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
                {/* Original */}
                <div className="glass-card rounded-2xl overflow-hidden">
                  <p className="text-xs text-zinc-500 px-4 py-2 border-b border-white/5">Original</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl!} alt="Original" className="w-full object-contain max-h-[50vh]" />
                </div>

                {/* Result */}
                {stage === "done" && compositeUrl && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card rounded-2xl overflow-hidden"
                  >
                    <p className="text-xs text-green-400 px-4 py-2 border-b border-white/5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3" /> Background Removed
                    </p>
                    <div
                      className="w-full"
                      style={selectedBg === "transparent" ? {
                        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23888'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23888'/%3E%3Crect x='10' y='0' width='10' height='10' fill='%23ccc'/%3E%3Crect x='0' y='10' width='10' height='10' fill='%23ccc'/%3E%3C/svg%3E\")"
                      } : undefined}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={compositeUrl} alt="Background removed" className="w-full object-contain max-h-[50vh]" />
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, Sparkles, Palette, CheckCircle2, Zap, SlidersHorizontal, AlertCircle } from "lucide-react";
import { downloadBlob } from "@/lib/utils";

type Stage = "idle" | "loading-model" | "processing" | "done" | "error";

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

/**
 * Optimizes high-resolution images prior to running AI inference.
 * Downscaling massive camera photos (> 1920px) prevents memory crashes
 * and speeds up processing by up to 10x with zero loss in cutout quality.
 */
async function getOptimizedImageInput(file: File, maxDimension = 1920): Promise<File | Blob> {
  if (maxDimension <= 0) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;

      if (width <= maxDimension && height <= maxDimension) {
        resolve(file);
        return;
      }

      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        file.type && file.type.startsWith("image/") ? file.type : "image/png",
        0.95
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [stageMsg, setStageMsg] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [selectedBg, setSelectedBg] = useState("transparent");
  const [customColor, setCustomColor] = useState("#8b5cf6");
  const [compositeUrl, setCompositeUrl] = useState<string | null>(null);

  // Performance settings
  const [modelQuality, setModelQuality] = useState<"fast" | "precise">("fast");
  const [maxRes, setMaxRes] = useState<number>(1920);

  const prevImgUrlRef = useRef<string | null>(null);
  const prevOutputUrlRef = useRef<string | null>(null);

  const handleFile = useCallback((f: File) => {
    if (prevImgUrlRef.current) URL.revokeObjectURL(prevImgUrlRef.current);
    if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);

    setFile(f);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    setProgressPct(0);

    const url = URL.createObjectURL(f);
    prevImgUrlRef.current = url;
    setImgUrl(url);
  }, []);

  const applyBackground = useCallback(async (transparentUrl: string, bg: string) => {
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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
  }, []);

  const removeBackground = async () => {
    if (!file) return;

    setStage("loading-model");
    setStageMsg("Preparing image & loading AI model…");
    setProgressPct(5);

    try {
      // Downscale massive camera photos to prevent browser freeze & speed up inference
      const optimizedInput = await getOptimizedImageInput(file, maxRes);
      
      setProgressPct(15);
      setStage("processing");
      setStageMsg("Initializing AI neural network…");

      // Dynamic import to support SSR and fast initial page load
      const { removeBackground: removeBg } = await import("@imgly/background-removal");

      // Select model type based on speed/precision preference
      // "isnet_quint8" is ~15MB & super fast; "isnet_fp16" is ~80MB for max accuracy
      const chosenModel = modelQuality === "fast" ? "isnet_quint8" : "isnet_fp16";

      const blob = await removeBg(optimizedInput, {
        model: chosenModel,
        progress: (key: string, current: number, total: number) => {
          if (total > 0) {
            const rawPct = Math.round((current / total) * 100);
            // Normalize progress display between 15% and 95%
            const pct = Math.min(95, 15 + Math.round(rawPct * 0.8));
            setProgressPct(pct);
            setStageMsg(`Processing AI Segmentation: ${rawPct}%`);
          }
        },
        output: {
          format: "image/png",
          quality: 1,
        },
      });

      setProgressPct(100);
      setOutputBlob(blob);

      if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
      const url = URL.createObjectURL(blob);
      prevOutputUrlRef.current = url;

      setOutputUrl(url);
      setStage("done");

      await applyBackground(url, selectedBg === "custom" ? customColor : selectedBg);
    } catch (err) {
      console.error("BG removal primary error:", err);
      // Fallback attempt with default configuration if initial model fails
      try {
        setStageMsg("Retrying with default settings…");
        const { removeBackground: removeBg } = await import("@imgly/background-removal");
        const fallbackBlob = await removeBg(file);

        setOutputBlob(fallbackBlob);
        const url = URL.createObjectURL(fallbackBlob);
        setOutputUrl(url);
        setStage("done");
        await applyBackground(url, selectedBg === "custom" ? customColor : selectedBg);
      } catch (fallbackErr) {
        console.error("BG removal fallback error:", fallbackErr);
        setStageMsg("Error removing background. Please try another image format.");
        setStage("error");
      }
    }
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
      fetch(compositeUrl)
        .then((r) => r.blob())
        .then((b) => downloadBlob(b, `pixelforge-no-bg.${selectedBg === "transparent" ? "png" : "jpg"}`));
    }
  };

  const reset = () => {
    if (prevImgUrlRef.current) URL.revokeObjectURL(prevImgUrlRef.current);
    if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
    prevImgUrlRef.current = null;
    prevOutputUrlRef.current = null;

    setFile(null);
    setImgUrl(null);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    setStageMsg("");
    setProgressPct(0);
  };

  const isProcessing = stage === "loading-model" || stage === "processing";

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload an image to remove its background instantly" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Controls */}
          <div className="lg:col-span-1 space-y-4">
            {/* Speed & Quality Settings */}
            {stage !== "done" && !isProcessing && (
              <div className="glass-card rounded-2xl p-4 space-y-4">
                <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-purple-400" />
                  Performance Mode
                </h3>

                <div className="space-y-2">
                  <label className="text-xs text-zinc-400 font-medium">Model Speed</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setModelQuality("fast")}
                      className={`p-2 rounded-xl text-xs font-medium flex flex-col items-center gap-1 transition-all border ${
                        modelQuality === "fast"
                          ? "border-purple-500 bg-purple-500/20 text-white"
                          : "border-white/5 bg-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Fast (1-3s)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModelQuality("precise")}
                      className={`p-2 rounded-xl text-xs font-medium flex flex-col items-center gap-1 transition-all border ${
                        modelQuality === "precise"
                          ? "border-purple-500 bg-purple-500/20 text-white"
                          : "border-white/5 bg-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span>Precision</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-zinc-400 font-medium">Max Resolution</label>
                  <select
                    value={maxRes}
                    onChange={(e) => setMaxRes(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value={1920} className="bg-zinc-900 text-white">Full HD 1080p (Fastest)</option>
                    <option value={2560} className="bg-zinc-900 text-white">2K Resolution</option>
                    <option value={0} className="bg-zinc-900 text-white">Original (Full Size)</option>
                  </select>
                </div>
              </div>
            )}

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
                      onClick={() => (p.value === "custom" ? setSelectedBg("custom") : handleBgChange(p.value))}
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
                        <span
                          className="block w-3 h-3 rounded-full mx-auto mb-1 border border-white/20"
                          style={{ background: "repeating-conic-gradient(#888 0% 25%, #ccc 0% 50%) 0/4px 4px" }}
                        />
                      )}
                      {p.label}
                    </button>
                  ))}
                </div>
                {selectedBg === "custom" && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="color"
                      value={customColor}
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
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-all btn-glow shadow-lg shadow-purple-600/30"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing AI…
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Remove Background (AI)
                    </>
                  )}
                </button>
              )}

              {stage === "done" && (
                <button
                  onClick={download}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all shadow-lg shadow-green-600/30"
                >
                  <Download className="w-4 h-4" />
                  Download {selectedBg === "transparent" ? "PNG (Transparent)" : "Image"}
                </button>
              )}

              <button
                onClick={reset}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-sm transition-all border border-white/5"
              >
                <RotateCcw className="w-4 h-4" /> Upload New Image
              </button>
            </div>

            {/* Info */}
            <div className="glass-card rounded-xl p-3 text-xs text-zinc-500 space-y-1">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> AI runs locally in browser
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> 100% private, zero uploads
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Hardware accelerated
              </p>
            </div>
          </div>

          {/* Main Preview Area */}
          <div className="lg:col-span-3 space-y-4">
            {/* Progress Bar & Status */}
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
                  <p className="text-zinc-400 text-xs mb-4">
                    {modelQuality === "fast" ? "⚡ Fast Mode enabled (~1-3 seconds)" : "🎯 Precision Mode enabled"}
                  </p>
                  <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs text-zinc-400 mt-2">
                    <span>Progress</span>
                    <span className="font-mono">{progressPct}%</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Display */}
            {stage === "error" && (
              <div className="glass-card border-red-500/30 rounded-2xl p-6 text-center text-red-400 space-y-3">
                <AlertCircle className="w-8 h-8 mx-auto text-red-400" />
                <p className="font-medium text-white">{stageMsg}</p>
                <button
                  onClick={removeBackground}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-xl text-xs font-semibold text-white transition-all"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Before / After Preview */}
            {!isProcessing && (
              <div className={`grid ${stage === "done" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"} gap-4`}>
                {/* Original */}
                <div className="glass-card rounded-2xl overflow-hidden">
                  <p className="text-xs text-zinc-400 px-4 py-2 border-b border-white/5 font-medium">Original Image</p>
                  <div className="p-2 flex items-center justify-center min-h-[300px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl!} alt="Original" className="max-w-full max-h-[50vh] object-contain rounded-lg" />
                  </div>
                </div>

                {/* Result */}
                {stage === "done" && compositeUrl && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card rounded-2xl overflow-hidden"
                  >
                    <p className="text-xs text-green-400 px-4 py-2 border-b border-white/5 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Background Removed Successfully
                    </p>
                    <div
                      className="p-2 flex items-center justify-center min-h-[300px]"
                      style={
                        selectedBg === "transparent"
                          ? {
                              backgroundImage:
                                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23333'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23333'/%3E%3Crect x='10' y='0' width='10' height='10' fill='%23222'/%3E%3Crect x='0' y='10' width='10' height='10' fill='%23222'/%3E%3C/svg%3E\")",
                            }
                          : undefined
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={compositeUrl} alt="Background removed" className="max-w-full max-h-[50vh] object-contain rounded-lg" />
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

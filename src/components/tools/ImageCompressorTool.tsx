"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, ArrowDownUp } from "lucide-react";
import { downloadBlob, dataURLtoBlob, formatBytes } from "@/lib/utils";

type Mode = "lossy" | "lossless";

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(80);
  const [mode, setMode] = useState<Mode>("lossy");
  const [format, setFormat] = useState("image/jpeg");
  const [processing, setProcessing] = useState(false);
  const [stats, setStats] = useState<{ original: number; output: number } | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [sliderX, setSliderX] = useState(50);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    setStats(null);
    setShowComparison(false);
    const url = URL.createObjectURL(f);
    setOriginalUrl(url);
  }, []);

  const compress = async () => {
    if (!file) return;
    setProcessing(true);

    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));

    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0);

    const q = mode === "lossless" ? 1.0 : quality / 100;
    const outputFmt = mode === "lossless" ? "image/png" : format;
    const dataUrl = canvas.toDataURL(outputFmt, q);
    const blob = dataURLtoBlob(dataUrl);

    setStats({ original: file.size, output: blob.size });
    setOutputUrl(dataUrl);
    setShowComparison(true);
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    const ext = (mode === "lossless" ? "png" : format.split("/")[1].replace("jpeg", "jpg"));
    downloadBlob(dataURLtoBlob(outputUrl), `pixelforge-compressed.${ext}`);
  };

  const reset = () => {
    setFile(null);
    setOriginalUrl(null);
    setOutputUrl(null);
    setStats(null);
    setShowComparison(false);
  };

  const savings = stats
    ? Math.max(0, Math.round((1 - stats.output / stats.original) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Mode */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Compression Mode</h3>
              <div className="grid grid-cols-2 gap-2">
                {(["lossy", "lossless"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${
                      mode === m
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                        : "bg-white/5 text-zinc-400 hover:text-white border border-white/5"
                    }`}
                    aria-pressed={mode === m}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="text-zinc-600 text-xs mt-2">
                {mode === "lossy"
                  ? "Smaller file size with minimal quality loss (JPG/WEBP)"
                  : "No quality loss — outputs lossless PNG"}
              </p>
            </div>

            {/* Quality slider */}
            {mode === "lossy" && (
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold">Quality</h3>
                  <span className="text-purple-400 font-bold text-lg">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  aria-label="Compression quality"
                  aria-valuemin={10}
                  aria-valuemax={100}
                  aria-valuenow={quality}
                />
                <div className="flex justify-between text-zinc-600 text-xs mt-1">
                  <span>Smaller file</span>
                  <span>Better quality</span>
                </div>

                <div className="mt-4">
                  <label className="text-zinc-500 text-xs mb-1.5 block">Output Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                    aria-label="Output format"
                  >
                    <option value="image/jpeg">JPG (best compression)</option>
                    <option value="image/webp">WEBP (modern format)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Stats */}
            {stats && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-5"
              >
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <ArrowDownUp className="w-4 h-4 text-purple-400" /> Compression Results
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Original:</span>
                    <span className="text-zinc-200">{formatBytes(stats.original)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Compressed:</span>
                    <span className="text-green-400 font-semibold">{formatBytes(stats.output)}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/5 flex justify-between">
                    <span className="text-zinc-400 text-sm">Saved:</span>
                    <span className={`font-bold text-sm ${savings > 0 ? "text-green-400" : "text-yellow-400"}`}>
                      {savings > 0 ? `-${savings}%` : "Already optimized"}
                    </span>
                  </div>
                </div>
                {/* Visual bar */}
                <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: `${100 - savings}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-purple-500 to-green-500 rounded-full"
                  />
                </div>
              </motion.div>
            )}

            <div className="flex gap-2">
              <button
                onClick={compress}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow"
              >
                {processing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Compressing…</>
                ) : (
                  "Compress Image"
                )}
              </button>
              <button onClick={reset} className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview / Comparison */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Before / After Comparison</h3>
                {showComparison && (
                  <span className="text-zinc-500 text-xs">Drag slider to compare</span>
                )}
              </div>

              {showComparison && originalUrl && outputUrl ? (
                <div
                  ref={comparisonRef}
                  className="relative rounded-xl overflow-hidden cursor-ew-resize select-none"
                  style={{ minHeight: 300 }}
                  onMouseMove={(e) => {
                    if (!comparisonRef.current) return;
                    const rect = comparisonRef.current.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    setSliderX(Math.max(5, Math.min(95, x)));
                  }}
                  role="img"
                  aria-label="Before and after comparison"
                >
                  {/* After (background) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={outputUrl} alt="After compression" className="w-full object-contain" />

                  {/* Before (clipped overlay) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${sliderX}%` }}
                    aria-hidden="true"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={originalUrl} alt="Before compression" className="w-full object-contain" style={{ minWidth: `${100 / (sliderX / 100)}%` }} />
                  </div>

                  {/* Slider handle */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
                    style={{ left: `${sliderX}%` }}
                    aria-hidden="true"
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center">
                      <div className="flex gap-0.5">
                        <div className="w-0.5 h-4 bg-zinc-400 rounded" />
                        <div className="w-0.5 h-4 bg-zinc-400 rounded" />
                      </div>
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="absolute top-2 left-2 badge badge-purple text-[10px]" aria-hidden="true">Before</div>
                  <div className="absolute top-2 right-2 bg-green-500/80 text-white rounded-full px-2 py-0.5 text-[10px] font-medium" aria-hidden="true">After</div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 bg-black/30 rounded-xl text-zinc-600">
                  {processing ? (
                    <div className="text-center">
                      <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-purple-400" />
                      <p>Compressing…</p>
                    </div>
                  ) : (
                    <p className="text-sm">Compress image to see before/after</p>
                  )}
                </div>
              )}

              {outputUrl && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={download}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Compressed Image {savings > 0 && `(${savings}% smaller)`}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

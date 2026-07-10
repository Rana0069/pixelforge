"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import {
  Download, Lock, Unlock, RotateCcw, Settings2,
  Image as ImageIcon, ZoomIn, Loader2
} from "lucide-react";
import { downloadBlob, dataURLtoBlob, formatBytes } from "@/lib/utils";

type Unit = "px" | "%" | "in" | "cm" | "mm";

const PRESETS = [
  { label: "HD 720p", w: 1280, h: 720 },
  { label: "FHD 1080p", w: 1920, h: 1080 },
  { label: "4K UHD", w: 3840, h: 2160 },
  { label: "Instagram Square", w: 1080, h: 1080 },
  { label: "Instagram Story", w: 1080, h: 1920 },
  { label: "Twitter Header", w: 1500, h: 500 },
  { label: "Facebook Cover", w: 820, h: 312 },
  { label: "YouTube Thumbnail", w: 1280, h: 720 },
  { label: "Favicon (32x32)", w: 32, h: 32 },
  { label: "Profile Photo", w: 500, h: 500 },
];

export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [unit, setUnit] = useState<Unit>("px");
  const [locked, setLocked] = useState(true);
  const [quality, setQuality] = useState(92);
  const [format, setFormat] = useState("image/png");
  const [processing, setProcessing] = useState(false);
  const [outputSize, setOutputSize] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const DPI = 96;
  const toPixels = (val: number, u: Unit): number => {
    if (u === "px") return val;
    if (u === "%") return originalDims ? (originalDims.w * val) / 100 : val;
    if (u === "in") return val * DPI;
    if (u === "cm") return val * (DPI / 2.54);
    if (u === "mm") return val * (DPI / 25.4);
    return val;
  };

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreview(null);
    setOutputSize(null);
    const img = new Image();
    img.onload = () => {
      setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
    };
    img.src = URL.createObjectURL(f);
  }, []);

  const handleWidthChange = (v: string) => {
    setWidth(v);
    if (locked && originalDims && v) {
      const pxW = toPixels(parseFloat(v), unit);
      const ratio = originalDims.h / originalDims.w;
      const newH = unit === "%" ? v : String(Math.round(pxW * ratio));
      setHeight(newH);
    }
  };

  const handleHeightChange = (v: string) => {
    setHeight(v);
    if (locked && originalDims && v) {
      const pxH = toPixels(parseFloat(v), unit);
      const ratio = originalDims.w / originalDims.h;
      const newW = unit === "%" ? v : String(Math.round(pxH * ratio));
      setWidth(newW);
    }
  };

  const applyPreset = (w: number, h: number) => {
    setUnit("px");
    setWidth(String(w));
    setHeight(String(h));
    setLocked(false);
  };

  const process = async () => {
    if (!file || !width || !height) return;
    setProcessing(true);
    setPreview(null);

    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));

    const targetW = Math.max(1, Math.round(toPixels(parseFloat(width), unit)));
    const targetH = Math.max(1, Math.round(toPixels(parseFloat(height), unit)));

    const canvas = canvasRef.current!;
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL(format, quality / 100);
    const blob = dataURLtoBlob(dataUrl);
    setOutputSize(blob.size);
    setPreview(dataUrl);
    setProcessing(false);
  };

  const download = () => {
    if (!preview) return;
    const ext = format.split("/")[1].replace("jpeg", "jpg");
    const blob = dataURLtoBlob(preview);
    downloadBlob(blob, `pixelforge-resized.${ext}`);
  };

  const reset = () => {
    setFile(null);
    setOriginalDims(null);
    setWidth("");
    setHeight("");
    setPreview(null);
    setOutputSize(null);
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-5">
            {/* Dimensions */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-purple-400" /> Dimensions
                </h3>
                {/* Unit selector */}
                <div className="flex gap-1">
                  {(["px", "%", "in", "cm", "mm"] as Unit[]).map((u) => (
                    <button
                      key={u}
                      onClick={() => { setUnit(u); setWidth(""); setHeight(""); }}
                      className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                        unit === u ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
                      }`}
                      aria-pressed={unit === u}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="text-zinc-500 text-xs mb-1 block">Width ({unit})</label>
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500/50"
                    aria-label="Width"
                    min={1}
                  />
                </div>

                <button
                  onClick={() => setLocked(!locked)}
                  className="mt-5 p-2 rounded-lg bg-white/5 hover:bg-purple-500/15 text-zinc-400 hover:text-purple-400 transition-all"
                  aria-label={locked ? "Unlock aspect ratio" : "Lock aspect ratio"}
                  title={locked ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                >
                  {locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>

                <div className="flex-1">
                  <label className="text-zinc-500 text-xs mb-1 block">Height ({unit})</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500/50"
                    aria-label="Height"
                    min={1}
                  />
                </div>
              </div>

              {originalDims && (
                <p className="text-zinc-600 text-xs mt-2">
                  Original: {originalDims.w} × {originalDims.h} px
                </p>
              )}
            </div>

            {/* Presets */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-3">Common Presets</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p.w, p.h)}
                    className="px-2.5 py-1.5 rounded-lg bg-white/4 hover:bg-purple-500/12 text-zinc-400 hover:text-purple-300 text-xs text-left transition-all border border-white/4 hover:border-purple-500/20"
                  >
                    <span className="block text-white font-medium">{p.label}</span>
                    <span className="text-[10px] opacity-60">{p.w}×{p.h}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Output settings */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-3">Output Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-zinc-500 text-xs mb-1 block">Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm focus:outline-none"
                    aria-label="Output format"
                  >
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPG</option>
                    <option value="image/webp">WEBP</option>
                  </select>
                </div>
                {format !== "image/png" && (
                  <div>
                    <label className="text-zinc-500 text-xs mb-1 flex justify-between">
                      <span>Quality</span>
                      <span className="text-purple-400">{quality}%</span>
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      aria-label="Output quality"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={process}
                disabled={processing || !width || !height}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-all btn-glow"
              >
                {processing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                ) : (
                  <><ZoomIn className="w-4 h-4" /> Resize Image</>
                )}
              </button>
              <button
                onClick={reset}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all"
                aria-label="Reset"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5 h-full min-h-80 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-purple-400" /> Preview
                </h3>
                {outputSize && (
                  <span className="badge badge-purple text-xs">
                    Output: {formatBytes(outputSize)}
                  </span>
                )}
              </div>

              <div className="flex-1 flex items-center justify-center bg-black/30 rounded-xl overflow-hidden min-h-64">
                <AnimatePresence mode="wait">
                  {preview ? (
                    <motion.img
                      key="preview"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      src={preview}
                      alt="Resized preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : processing ? (
                    <motion.div
                      key="processing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center text-zinc-500"
                    >
                      <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-purple-400" />
                      <p>Processing…</p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center text-zinc-600"
                    >
                      <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Click &quot;Resize Image&quot; to preview</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {preview && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={download}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Resized Image
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

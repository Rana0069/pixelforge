"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, Wand2 } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

interface Adjustments {
  brightness: number; contrast: number; saturation: number;
  hue: number; blur: number; sepia: number; grayscale: number;
  invert: number; opacity: number; sharpness: number;
}

const DEFAULTS: Adjustments = {
  brightness: 100, contrast: 100, saturation: 100,
  hue: 0, blur: 0, sepia: 0, grayscale: 0,
  invert: 0, opacity: 100, sharpness: 0,
};

const FILTERS = [
  { name: "None", values: DEFAULTS },
  { name: "Vintage", values: { ...DEFAULTS, sepia: 60, contrast: 110, brightness: 95 } },
  { name: "Mono", values: { ...DEFAULTS, grayscale: 100, contrast: 110 } },
  { name: "Warm", values: { ...DEFAULTS, sepia: 20, brightness: 105, saturation: 120 } },
  { name: "Cool", values: { ...DEFAULTS, hue: 180, saturation: 80, brightness: 95 } },
  { name: "Cyberpunk", values: { ...DEFAULTS, hue: 270, saturation: 150, contrast: 130, brightness: 90 } },
  { name: "Neon", values: { ...DEFAULTS, saturation: 200, brightness: 110, contrast: 120 } },
  { name: "Sepia", values: { ...DEFAULTS, sepia: 100 } },
  { name: "Film", values: { ...DEFAULTS, contrast: 90, brightness: 105, sepia: 15, grayscale: 10 } },
  { name: "Faded", values: { ...DEFAULTS, opacity: 85, contrast: 80, brightness: 110 } },
  { name: "Drama", values: { ...DEFAULTS, contrast: 150, brightness: 85, saturation: 80 } },
  { name: "Vivid", values: { ...DEFAULTS, saturation: 180, contrast: 115, brightness: 105 } },
];

const SLIDERS = [
  { key: "brightness", label: "Brightness", min: 0, max: 200, unit: "%" },
  { key: "contrast", label: "Contrast", min: 0, max: 200, unit: "%" },
  { key: "saturation", label: "Saturation", min: 0, max: 300, unit: "%" },
  { key: "hue", label: "Hue Rotate", min: 0, max: 360, unit: "deg" },
  { key: "sepia", label: "Sepia", min: 0, max: 100, unit: "%" },
  { key: "grayscale", label: "Grayscale", min: 0, max: 100, unit: "%" },
  { key: "blur", label: "Blur", min: 0, max: 20, unit: "px" },
  { key: "opacity", label: "Opacity", min: 0, max: 100, unit: "%" },
];

function buildCSSFilter(adj: Adjustments) {
  return [
    `brightness(${adj.brightness}%)`,
    `contrast(${adj.contrast}%)`,
    `saturate(${adj.saturation}%)`,
    `hue-rotate(${adj.hue}deg)`,
    `sepia(${adj.sepia}%)`,
    `grayscale(${adj.grayscale}%)`,
    `blur(${adj.blur}px)`,
    `opacity(${adj.opacity}%)`,
    adj.invert > 50 ? "invert(1)" : "",
  ].filter(Boolean).join(" ");
}

export function PhotoEditorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [adj, setAdj] = useState<Adjustments>(DEFAULTS);
  const [activeFilter, setActiveFilter] = useState("None");
  const [format, setFormat] = useState("image/png");
  const [quality, setQuality] = useState(92);
  const [processing, setProcessing] = useState(false);
  const previewRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setAdj(DEFAULTS);
    setActiveFilter("None");
    setOriginalUrl(URL.createObjectURL(f));
  }, []);

  const applyFilter = (filter: typeof FILTERS[0]) => {
    setActiveFilter(filter.name);
    setAdj(filter.values);
  };

  const setSlider = (key: keyof Adjustments, val: number) => {
    setAdj((a) => ({ ...a, [key]: val }));
    setActiveFilter("Custom");
  };

  const reset = () => { setAdj(DEFAULTS); setActiveFilter("None"); };

  const download = async () => {
    if (!file || !originalUrl) return;
    setProcessing(true);

    const img = new Image();
    img.src = originalUrl;
    await new Promise((r) => (img.onload = r));

    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.filter = buildCSSFilter(adj);
    ctx.drawImage(img, 0, 0);

    const dataUrl = canvas.toDataURL(format, quality / 100);
    const blob = dataURLtoBlob(dataUrl);
    const ext = format.split("/")[1].replace("jpeg", "jpg");
    downloadBlob(blob, `pixelforge-edited.${ext}`);
    setProcessing(false);
  };

  const clearFile = () => {
    setFile(null);
    setOriginalUrl(null);
    setAdj(DEFAULTS);
  };

  const cssFilter = buildCSSFilter(adj);

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4 max-h-[85vh] overflow-y-auto pr-1">
            {/* Filters */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-purple-400" /> Filters
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {FILTERS.map((f) => (
                  <button
                    key={f.name}
                    onClick={() => applyFilter(f)}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${
                      activeFilter === f.name
                        ? "bg-purple-600 text-white"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/8"
                    }`}
                    aria-pressed={activeFilter === f.name}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold">Adjustments</h3>
                <button
                  onClick={reset}
                  className="text-zinc-500 hover:text-purple-400 text-xs transition-colors"
                  aria-label="Reset adjustments"
                >
                  Reset
                </button>
              </div>
              <div className="space-y-4">
                {SLIDERS.map(({ key, label, min, max }) => (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="text-zinc-400" htmlFor={`slider-${key}`}>{label}</label>
                      <span className="text-purple-400">{adj[key as keyof Adjustments]}</span>
                    </div>
                    <input
                      id={`slider-${key}`}
                      type="range"
                      min={min}
                      max={max}
                      value={adj[key as keyof Adjustments]}
                      onChange={(e) => setSlider(key as keyof Adjustments, Number(e.target.value))}
                      aria-label={label}
                      aria-valuemin={min}
                      aria-valuemax={max}
                      aria-valuenow={adj[key as keyof Adjustments]}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Output */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-white font-semibold text-sm mb-3">Download Options</h3>
              <div className="space-y-2">
                <select value={format} onChange={(e) => setFormat(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                  aria-label="Output format">
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WEBP</option>
                </select>
                {format !== "image/png" && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="text-zinc-400" htmlFor="quality-slider">Quality</label>
                      <span className="text-purple-400">{quality}%</span>
                    </div>
                    <input id="quality-slider" type="range" min={10} max={100} value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))} aria-label="Quality" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={download} disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : <><Download className="w-4 h-4" /> Download</>}
              </button>
              <button onClick={clearFile} className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Change image">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-4 sticky top-20">
              <h3 className="text-white font-semibold mb-4">Live Preview</h3>
              <div className="bg-black/40 rounded-xl overflow-hidden flex items-center justify-center min-h-80"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff08'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff08'/%3E%3C/svg%3E\")" }}>
                {originalUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    ref={previewRef}
                    src={originalUrl}
                    alt="Edited preview"
                    style={{ filter: cssFilter }}
                    className="max-w-full max-h-[60vh] object-contain transition-all duration-150"
                  />
                )}
              </div>
              <p className="text-zinc-600 text-xs mt-2 text-center">
                Filter: <span className="text-purple-400">{activeFilter}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

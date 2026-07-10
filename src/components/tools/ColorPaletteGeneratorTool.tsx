"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { RotateCcw, Copy, Check } from "lucide-react";

interface ColorSwatch {
  hex: string; r: number; g: number; b: number;
  rgb: string; hsl: string; count: number;
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function extractPalette(imageData: ImageData, numColors: number): ColorSwatch[] {
  const data = imageData.data;
  const colorMap: Record<string, { r: number; g: number; b: number; count: number }> = {};

  // Sample every 4th pixel for performance
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] < 128) continue; // skip transparent
    // Quantize to reduce similar colors
    const r = Math.round(data[i] / 16) * 16;
    const g = Math.round(data[i + 1] / 16) * 16;
    const b = Math.round(data[i + 2] / 16) * 16;
    const key = `${r},${g},${b}`;
    if (!colorMap[key]) colorMap[key] = { r, g, b, count: 0 };
    colorMap[key].count++;
  }

  return Object.entries(colorMap)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, numColors * 5)
    // Remove near-duplicates
    .reduce((acc: ColorSwatch[], [, c]) => {
      const { r, g, b, count } = c;
      const isDuplicate = acc.some(
        (a) => Math.abs(a.r - r) < 30 && Math.abs(a.g - g) < 30 && Math.abs(a.b - b) < 30
      );
      if (!isDuplicate && acc.length < numColors) {
        const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
        acc.push({ hex, r, g, b, rgb: `rgb(${r}, ${g}, ${b})`, hsl: rgbToHsl(r, g, b), count });
      }
      return acc;
    }, []);
}

export function ColorPaletteGeneratorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [palette, setPalette] = useState<ColorSwatch[]>([]);
  const [numColors, setNumColors] = useState(8);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [selected, setSelected] = useState<ColorSwatch | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPalette([]);
    setSelected(null);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    // Auto-extract on upload
    extractFromUrl(url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const extractFromUrl = async (url: string) => {
    setGenerating(true);
    const img = new Image();
    img.src = url;
    await new Promise((r) => (img.onload = r));
    const canvas = canvasRef.current!;
    // Scale down for speed
    const scale = Math.min(1, 200 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const colors = extractPalette(imageData, numColors);
    setPalette(colors);
    setGenerating(false);
  };

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async (format: "hex" | "rgb" | "css") => {
    const text = format === "hex"
      ? palette.map((c) => c.hex).join(", ")
      : format === "rgb"
      ? palette.map((c) => c.rgb).join(", ")
      : `:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n")}\n}`;
    await navigator.clipboard.writeText(text);
    setCopied(`all-${format}`);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Drop an image to extract its color palette" />
      ) : (
        <div className="space-y-5">
          {/* Controls row */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <label className="text-zinc-400 text-sm">Colors:</label>
              {[4, 6, 8, 10, 12].map((n) => (
                <button key={n} onClick={() => { setNumColors(n); if (imgUrl) extractFromUrl(imgUrl); }}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${numColors === n ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                  aria-pressed={numColors === n}>
                  {n}
                </button>
              ))}
            </div>
            <button onClick={() => { setFile(null); setImgUrl(null); setPalette([]); setSelected(null); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white text-xs transition-all ml-auto">
              <RotateCcw className="w-3 h-3" /> New Image
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Source image */}
            <div className="lg:col-span-3 space-y-4">
              <div className="glass-card rounded-2xl p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl!} alt="Source" className="w-full rounded-xl object-contain max-h-72" />
              </div>

              {/* Palette swatches */}
              {palette.length > 0 && (
                <div className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold">Extracted Palette</h3>
                    <div className="flex gap-2">
                      {(["hex", "rgb", "css"] as const).map((f) => (
                        <button key={f} onClick={() => copyAll(f)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 text-zinc-400 hover:text-purple-400 text-xs uppercase transition-all">
                          {copied === `all-${f}` ? <><Check className="w-3 h-3 inline" /> Copied!</> : `Copy ${f.toUpperCase()}`}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Gradient bar */}
                  <div className="h-12 rounded-xl overflow-hidden mb-4 flex">
                    {palette.map((c) => (
                      <button key={c.hex} onClick={() => setSelected(c)}
                        className="flex-1 transition-all hover:flex-[2]"
                        style={{ background: c.hex }}
                        aria-label={`Select color ${c.hex}`}
                        title={c.hex}
                      />
                    ))}
                  </div>
                  {/* Swatches grid */}
                  <div className="grid grid-cols-4 gap-2">
                    {palette.map((c, i) => (
                      <motion.div key={c.hex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setSelected(c)}
                        className={`rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-105 border ${selected?.hex === c.hex ? "border-purple-400 scale-105" : "border-white/10"}`}>
                        <div className="h-16" style={{ background: c.hex }} />
                        <div className="p-2 bg-zinc-900/80">
                          <p className="text-white text-xs font-mono">{c.hex}</p>
                          <button onClick={(e) => { e.stopPropagation(); copy(c.hex, c.hex); }}
                            className="text-zinc-500 hover:text-purple-400 mt-0.5 transition-colors"
                            aria-label={`Copy ${c.hex}`}>
                            {copied === c.hex ? <Check className="w-2.5 h-2.5 text-green-400" /> : <Copy className="w-2.5 h-2.5" />}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Selected color detail */}
            <div className="lg:col-span-2">
              {selected ? (
                <div className="glass-card rounded-2xl overflow-hidden sticky top-20">
                  <div className="h-32" style={{ background: selected.hex }} />
                  <div className="p-5">
                    <h3 className="text-white font-semibold mb-3">Selected Color</h3>
                    {[
                      { label: "HEX", value: selected.hex },
                      { label: "RGB", value: selected.rgb },
                      { label: "HSL", value: selected.hsl },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div>
                          <span className="text-zinc-500 text-xs">{label} </span>
                          <span className="text-white text-sm font-mono">{value}</span>
                        </div>
                        <button onClick={() => copy(value, `${label}-detail`)}
                          className="text-zinc-500 hover:text-purple-400 transition-colors p-1" aria-label={`Copy ${label}`}>
                          {copied === `${label}-detail` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : generating ? (
                <div className="glass-card rounded-2xl p-8 text-center">
                  <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-zinc-500 text-sm">Extracting colors…</p>
                </div>
              ) : (
                <div className="glass-card rounded-2xl p-8 text-center text-zinc-600">
                  <div className="text-4xl mb-3">🎨</div>
                  <p className="text-sm">Click a swatch to see color details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

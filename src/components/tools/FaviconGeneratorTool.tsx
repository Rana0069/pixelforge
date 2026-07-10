"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2 } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

const SIZES = [16, 32, 48, 64, 96, 128, 192, 256, 512];

export function FaviconGeneratorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [previews, setPreviews] = useState<{ size: number; dataUrl: string }[]>([]);
  const [processing, setProcessing] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 32, 48, 192, 512]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreviews([]);
    setImgUrl(URL.createObjectURL(f));
  }, []);

  const generate = async () => {
    if (!file || !imgUrl) return;
    setProcessing(true);
    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));
    const canvas = canvasRef.current!;
    const results: { size: number; dataUrl: string }[] = [];
    for (const size of selectedSizes) {
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, size, size);
      results.push({ size, dataUrl: canvas.toDataURL("image/png") });
    }
    setPreviews(results);
    setProcessing(false);
  };

  const downloadSingle = (preview: { size: number; dataUrl: string }) => {
    downloadBlob(dataURLtoBlob(preview.dataUrl), `favicon-${preview.size}x${preview.size}.png`);
  };

  const downloadAll = async () => {
    // Download each as separate file (ZIP would need jszip, use individual for now)
    for (const p of previews) {
      downloadBlob(dataURLtoBlob(p.dataUrl), `favicon-${p.size}x${p.size}.png`);
    }
  };

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].sort((a, b) => a - b)
    );
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload a logo or icon (PNG with transparent background works best)" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Size selector */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3">Select Sizes to Generate</h3>
              <div className="grid grid-cols-3 gap-2">
                {SIZES.map((size) => (
                  <button key={size} onClick={() => toggleSize(size)}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${
                      selectedSizes.includes(size)
                        ? "bg-purple-600 text-white"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/8"
                    }`}
                    aria-pressed={selectedSizes.includes(size)}>
                    {size}×{size}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => setSelectedSizes(SIZES)} className="text-xs text-purple-400 hover:text-purple-300">Select all</button>
                <span className="text-zinc-600">·</span>
                <button onClick={() => setSelectedSizes([16, 32, 48])} className="text-xs text-zinc-400 hover:text-zinc-300">Minimal set</button>
              </div>
            </div>

            {/* Instructions */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-white font-semibold text-sm mb-2">How to use favicons</h3>
              <div className="space-y-2 text-xs text-zinc-500 leading-relaxed">
                <p>1. Place favicon files in your website&apos;s root or <code className="text-purple-300">/public</code> folder</p>
                <p>2. Add to your HTML <code className="text-purple-300">&lt;head&gt;</code>:</p>
                <pre className="bg-black/30 rounded-lg p-2 text-[10px] text-zinc-400 overflow-x-auto">
{`<link rel="icon" sizes="32x32" 
  href="/favicon-32x32.png">
<link rel="apple-touch-icon" 
  sizes="192x192" 
  href="/favicon-192x192.png">`}
                </pre>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={generate} disabled={processing || selectedSizes.length === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</> : "Generate Favicons"}
              </button>
              <button onClick={() => { setFile(null); setImgUrl(null); setPreviews([]); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Generated Favicons</h3>
                {previews.length > 0 && (
                  <button onClick={downloadAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600/20 text-green-400 border border-green-500/20 text-xs font-medium hover:bg-green-600/30 transition-all">
                    <Download className="w-3 h-3" /> Download All
                  </button>
                )}
              </div>

              {previews.length === 0 ? (
                <div className="text-center py-12 text-zinc-600">
                  <p className="text-sm">Select sizes and click Generate</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {previews.map((p) => (
                    <motion.div key={p.size} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      className="glass-card rounded-xl p-3 text-center">
                      <div className="flex items-center justify-center bg-white/5 rounded-lg p-2 mb-2"
                        style={{ minHeight: Math.min(p.size, 64) + 16 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.dataUrl} alt={`Favicon ${p.size}x${p.size}`}
                          style={{ width: Math.min(p.size, 64), height: Math.min(p.size, 64), imageRendering: p.size < 32 ? "pixelated" : "auto" }}
                        />
                      </div>
                      <p className="text-zinc-400 text-xs mb-1">{p.size}×{p.size}</p>
                      <button onClick={() => downloadSingle(p)}
                        className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-0.5 mx-auto transition-colors">
                        <Download className="w-2.5 h-2.5" /> Save
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

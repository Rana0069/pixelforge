"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import {
  Download, RotateCcw, Loader2, RotateCw,
  FlipHorizontal, FlipVertical, RefreshCw
} from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

export function RotateFlipTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState("image/png");
  const [quality, setQuality] = useState(92);
  const [processing, setProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    setAngle(0);
    setFlipH(false);
    setFlipV(false);
    setImgUrl(URL.createObjectURL(f));
  }, []);

  const rotate = (deg: number) => setAngle((a) => (a + deg + 360) % 360);

  const apply = async () => {
    if (!file || !imgUrl) return;
    setProcessing(true);
    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));

    const canvas = canvasRef.current!;
    const rad = (angle * Math.PI) / 180;
    const isOdd = angle === 90 || angle === 270;
    canvas.width = isOdd ? img.naturalHeight : img.naturalWidth;
    canvas.height = isOdd ? img.naturalWidth : img.naturalHeight;

    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();

    const isLossless = format === "image/png";
    const dataUrl = canvas.toDataURL(format, isLossless ? 1.0 : quality / 100);
    setOutputUrl(dataUrl);
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    const ext = format.split("/")[1].replace("jpeg", "jpg");
    downloadBlob(dataURLtoBlob(outputUrl), `pixelforge-rotated.${ext}`);
  };

  const getPreviewTransform = () => {
    const parts = [];
    if (angle) parts.push(`rotate(${angle}deg)`);
    if (flipH) parts.push("scaleX(-1)");
    if (flipV) parts.push("scaleY(-1)");
    return parts.join(" ") || "none";
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Rotation controls */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Rotate</h3>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => rotate(-90)}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-purple-500/12 text-zinc-300 hover:text-white transition-all border border-white/6"
                  aria-label="Rotate 90 degrees left">
                  <RotateCcw className="w-4 h-4" /> 90° Left
                </button>
                <button onClick={() => rotate(90)}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-purple-500/12 text-zinc-300 hover:text-white transition-all border border-white/6"
                  aria-label="Rotate 90 degrees right">
                  <RotateCw className="w-4 h-4" /> 90° Right
                </button>
                <button onClick={() => rotate(180)}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-purple-500/12 text-zinc-300 hover:text-white transition-all border border-white/6"
                  aria-label="Rotate 180 degrees">
                  <RefreshCw className="w-4 h-4" /> 180°
                </button>
                <button onClick={() => { setAngle(0); setFlipH(false); setFlipV(false); setOutputUrl(null); }}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-red-500/12 text-zinc-300 hover:text-red-400 transition-all border border-white/6"
                  aria-label="Reset rotation">
                  <RotateCcw className="w-4 h-4" /> Reset
                </button>
              </div>

              {/* Custom angle */}
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <label className="text-zinc-400" htmlFor="angle-slider">Custom Angle</label>
                  <span className="text-purple-400">{angle}°</span>
                </div>
                <input id="angle-slider" type="range" min={0} max={359} value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))} aria-label="Rotation angle" />
              </div>
            </div>

            {/* Flip controls */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3">Flip / Mirror</h3>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setFlipH((f) => !f)}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all border ${
                    flipH ? "bg-purple-600/20 border-purple-500/40 text-purple-300" : "bg-white/5 border-white/6 text-zinc-300 hover:text-white hover:bg-purple-500/8"
                  }`}
                  aria-pressed={flipH}>
                  <FlipHorizontal className="w-4 h-4" /> Flip H
                </button>
                <button onClick={() => setFlipV((f) => !f)}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all border ${
                    flipV ? "bg-purple-600/20 border-purple-500/40 text-purple-300" : "bg-white/5 border-white/6 text-zinc-300 hover:text-white hover:bg-purple-500/8"
                  }`}
                  aria-pressed={flipV}>
                  <FlipVertical className="w-4 h-4" /> Flip V
                </button>
              </div>
            </div>

            {/* Output settings */}
            <div className="glass-card rounded-2xl p-4">
              <label className="text-white font-semibold text-sm block mb-2">Output Format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm mb-2">
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WEBP</option>
              </select>
              {format !== "image/png" && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="text-zinc-400">Quality</label>
                    <span className="text-purple-400">{quality}%</span>
                  </div>
                  <input type="range" min={10} max={100} value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))} aria-label="Quality" />
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={apply} disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : "Apply & Export"}
              </button>
              <button onClick={() => { setFile(null); setImgUrl(null); setOutputUrl(null); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Live Preview</h3>
                <span className="text-zinc-500 text-xs">
                  {angle}° rotation{flipH ? " · Flip H" : ""}{flipV ? " · Flip V" : ""}
                </span>
              </div>
              <div className="flex items-center justify-center bg-black/30 rounded-xl min-h-64 overflow-hidden"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff06'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff06'/%3E%3C/svg%3E\")" }}>
                {imgUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgUrl} alt="Preview"
                    className="max-w-full max-h-72 object-contain transition-all duration-300"
                    style={{ transform: getPreviewTransform() }}
                  />
                )}
              </div>

              {outputUrl && (
                <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  onClick={download}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                  <Download className="w-4 h-4" /> Download Result
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

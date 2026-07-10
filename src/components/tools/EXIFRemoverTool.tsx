"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Shield, Loader2, CheckCircle } from "lucide-react";
import { downloadBlob, dataURLtoBlob, formatBytes } from "@/lib/utils";

export function EXIFRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [done, setDone] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [stats, setStats] = useState<{ original: number; output: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [format, setFormat] = useState("image/png");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setDone(false);
    setOutputUrl(null);
    setStats(null);
  }, []);

  const strip = async () => {
    if (!file) return;
    setProcessing(true);
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));
    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    // Drawing to canvas strips all metadata — that's the technique
    const isLossless = format === "image/png";
    const dataUrl = canvas.toDataURL(format, isLossless ? 1.0 : 0.95);
    const blob = dataURLtoBlob(dataUrl);
    setStats({ original: file.size, output: blob.size });
    setOutputUrl(dataUrl);
    setDone(true);
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    const ext = format.split("/")[1].replace("jpeg", "jpg");
    downloadBlob(dataURLtoBlob(outputUrl), `pixelforge-clean.${ext}`);
  };

  const EXIF_FIELDS = [
    "GPS Location", "Camera Model", "Lens Info", "Shutter Speed",
    "ISO", "Aperture", "Exposure", "Date/Time", "Software",
    "Author/Copyright", "Thumbnail", "Color Profile",
  ];

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* What gets stripped */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" /> Metadata Removed
              </h3>
              <div className="space-y-2">
                {EXIF_FIELDS.map((field) => (
                  <div key={field} className="flex items-center gap-2 text-sm">
                    <CheckCircle className={`w-3.5 h-3.5 flex-shrink-0 ${done ? "text-green-400" : "text-zinc-600"}`} />
                    <span className={done ? "text-zinc-300" : "text-zinc-600"}>{field}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <label className="text-white font-semibold text-sm block mb-2">Output Format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm">
                <option value="image/png">PNG (recommended)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>

            {stats && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-4 border border-green-500/20 bg-green-500/5">
                <h4 className="text-green-400 font-semibold text-sm mb-2 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" /> EXIF Stripped!
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Original:</span>
                    <span className="text-zinc-300">{formatBytes(stats.original)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Clean file:</span>
                    <span className="text-green-400 font-medium">{formatBytes(stats.output)}</span>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="flex gap-2">
              <button onClick={strip} disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Removing…</> : <><Shield className="w-4 h-4" /> Strip EXIF</>}
              </button>
              <button onClick={() => { setFile(null); setOutputUrl(null); setDone(false); setStats(null); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {outputUrl && (
              <button onClick={download}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                <Download className="w-4 h-4" /> Download Clean Image
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Privacy Notice</h3>
              <div className="bg-green-500/8 border border-green-500/20 rounded-xl p-5 mb-4">
                <p className="text-green-300 text-sm leading-relaxed">
                  🔒 <strong>100% Private:</strong> Your image is processed entirely in your browser using
                  the Canvas API. EXIF data is stripped by re-drawing the image to a clean canvas —
                  no data is sent to any server.
                </p>
              </div>
              <div className="bg-zinc-900/50 rounded-xl p-4">
                <p className="text-zinc-400 text-sm font-semibold mb-2">What is EXIF data?</p>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  EXIF (Exchangeable Image File Format) metadata is hidden data embedded in photos
                  by your camera or phone. It can contain your precise GPS location, device model,
                  date/time, camera settings, and more. Stripping EXIF protects your privacy
                  before sharing photos online.
                </p>
              </div>
              {file && (
                <div className="mt-4 p-3 bg-white/3 rounded-lg">
                  <p className="text-zinc-400 text-xs">
                    File: <span className="text-white">{file.name}</span> ({formatBytes(file.size)})
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

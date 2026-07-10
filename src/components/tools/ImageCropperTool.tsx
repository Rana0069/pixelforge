"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import {
  Download, RotateCcw, Loader2, Crop, Lock, Unlock, Move
} from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

const ASPECT_PRESETS = [
  { label: "Free", w: 0, h: 0 },
  { label: "1:1 Square", w: 1, h: 1 },
  { label: "4:3", w: 4, h: 3 },
  { label: "16:9", w: 16, h: 9 },
  { label: "3:2", w: 3, h: 2 },
  { label: "2:3 Portrait", w: 2, h: 3 },
  { label: "9:16 Story", w: 9, h: 16 },
  { label: "Circle", w: 1, h: 1 },
];

interface CropBox { x: number; y: number; w: number; h: number }

export function ImageCropperTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [imgDims, setImgDims] = useState({ w: 0, h: 0 });
  const [cropBox, setCropBox] = useState<CropBox>({ x: 0, y: 0, w: 0, h: 0 });
  const [activePreset, setActivePreset] = useState("Free");
  const [circle, setCircle] = useState(false);
  const [format, setFormat] = useState("image/png");
  const [quality, setQuality] = useState(92);
  const [processing, setProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState<"move" | "tl" | "tr" | "bl" | "br" | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, box: { x: 0, y: 0, w: 0, h: 0 } });
  const [aspectLock, setAspectLock] = useState<{ w: number; h: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const displayImgRef = useRef<HTMLImageElement>(null);
  const [displayScale, setDisplayScale] = useState(1);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    const img = new Image();
    img.onload = () => {
      setImgDims({ w: img.naturalWidth, h: img.naturalHeight });
      setCropBox({ x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight });
      setActivePreset("Free");
    };
    img.src = url;
  }, []);

  // Update display scale when image loads
  useEffect(() => {
    if (!displayImgRef.current || !imgDims.w) return;
    const obs = new ResizeObserver(() => {
      if (displayImgRef.current) {
        setDisplayScale(displayImgRef.current.clientWidth / imgDims.w);
      }
    });
    if (displayImgRef.current) obs.observe(displayImgRef.current);
    return () => obs.disconnect();
  }, [imgDims]);

  const applyPreset = (preset: typeof ASPECT_PRESETS[0]) => {
    setActivePreset(preset.label);
    setCircle(preset.label === "Circle");
    if (preset.w === 0) {
      setAspectLock(null);
      setCropBox({ x: 0, y: 0, w: imgDims.w, h: imgDims.h });
      return;
    }
    const ratio = preset.w / preset.h;
    setAspectLock({ w: preset.w, h: preset.h });
    // Fit aspect ratio into image
    let w = imgDims.w;
    let h = Math.round(w / ratio);
    if (h > imgDims.h) { h = imgDims.h; w = Math.round(h * ratio); }
    const x = Math.round((imgDims.w - w) / 2);
    const y = Math.round((imgDims.h - h) / 2);
    setCropBox({ x, y, w, h });
  };

  const crop = async () => {
    if (!file || !imgUrl) return;
    setProcessing(true);
    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));
    const canvas = canvasRef.current!;
    canvas.width = cropBox.w;
    canvas.height = cropBox.h;
    const ctx = canvas.getContext("2d")!;
    if (circle) {
      ctx.beginPath();
      ctx.arc(cropBox.w / 2, cropBox.h / 2, Math.min(cropBox.w, cropBox.h) / 2, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.drawImage(img, cropBox.x, cropBox.y, cropBox.w, cropBox.h, 0, 0, cropBox.w, cropBox.h);
    const isLossless = format === "image/png";
    const dataUrl = canvas.toDataURL(format, isLossless ? 1.0 : quality / 100);
    setOutputUrl(dataUrl);
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    const ext = format.split("/")[1].replace("jpeg", "jpg");
    downloadBlob(dataURLtoBlob(outputUrl), `pixelforge-cropped.${ext}`);
  };

  // Handle drag events on the crop overlay
  const onMouseDown = (e: React.MouseEvent, handle: typeof dragging) => {
    e.preventDefault();
    setDragging(handle);
    setDragStart({ x: e.clientX, y: e.clientY, box: { ...cropBox } });
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging || !displayScale) return;
      const dx = (e.clientX - dragStart.x) / displayScale;
      const dy = (e.clientY - dragStart.y) / displayScale;
      const b = dragStart.box;
      const aspect = aspectLock ? aspectLock.w / aspectLock.h : null;
      let { x, y, w, h } = b;

      if (dragging === "move") {
        x = Math.max(0, Math.min(imgDims.w - w, b.x + dx));
        y = Math.max(0, Math.min(imgDims.h - h, b.y + dy));
      } else if (dragging === "br") {
        w = Math.max(20, b.w + dx);
        h = aspect ? w / aspect : Math.max(20, b.h + dy);
        w = Math.min(imgDims.w - x, w);
        h = Math.min(imgDims.h - y, h);
      } else if (dragging === "tl") {
        const nx = b.x + dx; const ny = b.y + dy;
        w = Math.max(20, b.w - dx); h = aspect ? w / aspect : Math.max(20, b.h - dy);
        x = Math.max(0, nx); y = Math.max(0, ny);
      } else if (dragging === "tr") {
        w = Math.max(20, b.w + dx); h = aspect ? w / aspect : Math.max(20, b.h - dy);
        y = Math.max(0, b.y + dy);
        w = Math.min(imgDims.w - x, w); h = Math.min(imgDims.h, h);
      } else if (dragging === "bl") {
        w = Math.max(20, b.w - dx); h = aspect ? w / aspect : Math.max(20, b.h + dy);
        x = Math.max(0, b.x + dx);
        h = Math.min(imgDims.h - y, h);
      }
      setCropBox({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
    };
    const onMouseUp = () => setDragging(null);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => { window.removeEventListener("mousemove", onMouseMove); window.removeEventListener("mouseup", onMouseUp); };
  }, [dragging, dragStart, displayScale, aspectLock, imgDims]);

  const scaledBox = {
    left: cropBox.x * displayScale,
    top: cropBox.y * displayScale,
    width: cropBox.w * displayScale,
    height: cropBox.h * displayScale,
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Aspect presets */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3">Aspect Ratio Presets</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {ASPECT_PRESETS.map((preset) => (
                  <button key={preset.label} onClick={() => applyPreset(preset)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium text-left transition-all ${
                      activePreset === preset.label
                        ? "bg-purple-600 text-white"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/8"
                    }`}
                    aria-pressed={activePreset === preset.label}>
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button onClick={() => setAspectLock(aspectLock ? null : { w: cropBox.w, h: cropBox.h })}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                    aspectLock ? "bg-purple-600/20 text-purple-300" : "bg-white/5 text-zinc-400"
                  }`}>
                  {aspectLock ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  Lock ratio
                </button>
              </div>
            </div>

            {/* Manual crop values */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-3">Crop Area (pixels)</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "X", key: "x", max: imgDims.w },
                  { label: "Y", key: "y", max: imgDims.h },
                  { label: "Width", key: "w", max: imgDims.w },
                  { label: "Height", key: "h", max: imgDims.h },
                ].map(({ label, key, max }) => (
                  <div key={key}>
                    <label className="text-zinc-500 text-xs mb-1 block">{label}</label>
                    <input
                      type="number"
                      value={cropBox[key as keyof CropBox]}
                      onChange={(e) => setCropBox((b) => ({ ...b, [key]: Math.min(max, Math.max(0, Number(e.target.value))) }))}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                      aria-label={label}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Output format */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-white font-semibold text-sm mb-3">Output</h3>
              <select value={format} onChange={(e) => setFormat(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm mb-2">
                <option value="image/png">PNG (transparent)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WEBP</option>
              </select>
              {format !== "image/png" && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400">Quality</span>
                    <span className="text-purple-400">{quality}%</span>
                  </div>
                  <input type="range" min={10} max={100} value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))} aria-label="Quality" />
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={crop} disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Cropping…</> : <><Crop className="w-4 h-4" /> Crop Image</>}
              </button>
              <button onClick={() => { setFile(null); setImgUrl(null); setOutputUrl(null); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Canvas preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Move className="w-4 h-4 text-purple-400" /> Drag to adjust crop
                </h3>
                <span className="text-zinc-500 text-xs">
                  {cropBox.w} × {cropBox.h} px
                </span>
              </div>

              {/* Interactive crop area */}
              <div ref={containerRef}
                className="relative bg-black/40 rounded-xl overflow-hidden select-none"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff06'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff06'/%3E%3C/svg%3E\")" }}>
                {imgUrl && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={displayImgRef} src={imgUrl} alt="Source" className="w-full object-contain" onLoad={() => {
                      if (displayImgRef.current) setDisplayScale(displayImgRef.current.clientWidth / imgDims.w);
                    }} />

                    {/* Dark overlay outside crop */}
                    <div className="absolute inset-0 pointer-events-none" style={{
                      background: `linear-gradient(to right, rgba(0,0,0,0.5) ${scaledBox.left}px, transparent ${scaledBox.left}px, transparent ${scaledBox.left + scaledBox.width}px, rgba(0,0,0,0.5) ${scaledBox.left + scaledBox.width}px)`,
                    }} aria-hidden="true" />

                    {/* Crop box */}
                    <div
                      className="absolute border-2 border-purple-400/80 cursor-move"
                      style={{ left: scaledBox.left, top: scaledBox.top, width: scaledBox.width, height: scaledBox.height,
                        borderRadius: circle ? "50%" : undefined }}
                      onMouseDown={(e) => onMouseDown(e, "move")}
                      aria-label="Crop box — drag to move"
                      role="slider"
                    >
                      {/* Rule of thirds grid */}
                      <div className="absolute inset-0 pointer-events-none" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr 1fr" }}>
                        {Array.from({ length: 9 }).map((_, i) => (
                          <div key={i} className="border border-white/10" />
                        ))}
                      </div>

                      {/* Corner handles */}
                      {(["tl", "tr", "bl", "br"] as const).map((handle) => (
                        <div key={handle}
                          className="absolute w-3 h-3 bg-white border-2 border-purple-500 rounded-sm cursor-nwse-resize"
                          style={{
                            top: handle.includes("t") ? -6 : undefined,
                            bottom: handle.includes("b") ? -6 : undefined,
                            left: handle.includes("l") ? -6 : undefined,
                            right: handle.includes("r") ? -6 : undefined,
                          }}
                          onMouseDown={(e) => { e.stopPropagation(); onMouseDown(e, handle); }}
                          aria-label={`${handle} resize handle`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Output preview */}
              <AnimatePresence>
                {outputUrl && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                    <p className="text-zinc-400 text-xs mb-2">Cropped result preview:</p>
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={outputUrl} alt="Cropped" className="max-h-32 object-contain rounded-lg border border-white/10"
                        style={{ borderRadius: circle ? "50%" : undefined }} />
                      <button onClick={download}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                        <Download className="w-4 h-4" /> Download Cropped
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

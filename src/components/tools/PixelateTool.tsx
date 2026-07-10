"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, MousePointer2, Settings2 } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

type EditMode = "blur" | "pixelate";
type Rect = { x: number; y: number; w: number; h: number };

export function PixelateTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<EditMode>("pixelate");
  const [intensity, setIntensity] = useState(15);
  const [processing, setProcessing] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [regions, setRegions] = useState<(Rect & { mode: EditMode; intensity: number })[]>([]);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentRect, setCurrentRect] = useState<Rect | null>(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setRegions([]);
    setCurrentRect(null);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    const img = new Image();
    img.onload = () => setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
  }, []);

  const redrawCanvas = useCallback(() => {
    if (!canvasRef.current || !imgRef.current || !imgUrl) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.src = imgUrl;
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      // Draw saved regions
      regions.forEach((r) => applyEffect(ctx, r, img));

      // Draw current rect if drawing
      if (currentRect && isDrawing) {
        ctx.fillStyle = "rgba(139, 92, 246, 0.3)";
        ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
        ctx.lineWidth = 2 * (canvas.width / 500); // Scale line width
        ctx.fillRect(currentRect.x, currentRect.y, currentRect.w, currentRect.h);
        ctx.strokeRect(currentRect.x, currentRect.y, currentRect.w, currentRect.h);
      }
    };
  }, [imgUrl, regions, currentRect, isDrawing]);

  useEffect(() => {
    if (imgUrl) redrawCanvas();
  }, [redrawCanvas, imgUrl]);

  const applyEffect = (ctx: CanvasRenderingContext2D, r: Rect & { mode: EditMode; intensity: number }, img: HTMLImageElement) => {
    if (r.w === 0 || r.h === 0) return;
    
    // Create an offscreen canvas for the specific region
    const offCanvas = document.createElement("canvas");
    offCanvas.width = r.w;
    offCanvas.height = r.h;
    const offCtx = offCanvas.getContext("2d")!;
    
    // Draw only the region to the offscreen canvas
    offCtx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);

    if (r.mode === "blur") {
      offCtx.filter = `blur(${r.intensity}px)`;
      offCtx.drawImage(offCanvas, 0, 0);
      offCtx.filter = "none";
      ctx.drawImage(offCanvas, r.x, r.y);
    } else {
      // Pixelate mode
      const scale = r.intensity / 100; // 0.01 to 1
      const scaledW = Math.max(1, r.w * scale);
      const scaledH = Math.max(1, r.h * scale);
      
      const pxCanvas = document.createElement("canvas");
      pxCanvas.width = scaledW;
      pxCanvas.height = scaledH;
      const pxCtx = pxCanvas.getContext("2d")!;
      pxCtx.drawImage(offCanvas, 0, 0, scaledW, scaledH);
      
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pxCanvas, 0, 0, scaledW, scaledH, r.x, r.y, r.w, r.h);
      ctx.imageSmoothingEnabled = true;
    }
  };

  const getEventPos = (e: React.MouseEvent | React.TouchEvent, rect: DOMRect) => {
    let clientX, clientY;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: Math.round(((clientX - rect.left) / rect.width) * imgNatural.w),
      y: Math.round(((clientY - rect.top) / rect.height) * imgNatural.h),
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return;
    const pos = getEventPos(e, canvasRef.current.getBoundingClientRect());
    setIsDrawing(true);
    setStartPos(pos);
    setCurrentRect({ x: pos.x, y: pos.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !startPos || !canvasRef.current) return;
    // Prevent scrolling on touch devices while drawing
    if ("touches" in e) e.preventDefault();

    const pos = getEventPos(e, canvasRef.current.getBoundingClientRect());
    const x = Math.min(startPos.x, pos.x);
    const y = Math.min(startPos.y, pos.y);
    const w = Math.abs(pos.x - startPos.x);
    const h = Math.abs(pos.y - startPos.y);
    
    // Clamp to image boundaries
    const cx = Math.max(0, x);
    const cy = Math.max(0, y);
    const cw = Math.min(imgNatural.w - cx, w);
    const ch = Math.min(imgNatural.h - cy, h);

    setCurrentRect({ x: cx, y: cy, w: cw, h: ch });
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentRect && currentRect.w > 10 && currentRect.h > 10) {
      setRegions([...regions, { ...currentRect, mode, intensity }]);
    }
    setCurrentRect(null);
  };

  const undo = () => setRegions((prev) => prev.slice(0, -1));

  const download = async () => {
    if (!canvasRef.current) return;
    setProcessing(true);
    // Draw without the selection rectangle
    const canvas = document.createElement("canvas");
    canvas.width = imgNatural.w;
    canvas.height = imgNatural.h;
    const ctx = canvas.getContext("2d")!;
    
    const img = new Image();
    img.src = imgUrl!;
    await new Promise((r) => (img.onload = r));
    ctx.drawImage(img, 0, 0);
    regions.forEach((r) => applyEffect(ctx, r, img));
    
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    downloadBlob(dataURLtoBlob(dataUrl), "pixelforge-censored.jpg");
    setProcessing(false);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload an image to blur or pixelate areas" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-purple-400" />
                Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-zinc-400 text-xs block mb-2">Effect Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setMode("pixelate")}
                      className={`py-2 rounded-lg text-xs font-medium transition-all ${mode === "pixelate" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                      aria-pressed={mode === "pixelate"}>
                      Pixelate
                    </button>
                    <button onClick={() => setMode("blur")}
                      className={`py-2 rounded-lg text-xs font-medium transition-all ${mode === "blur" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                      aria-pressed={mode === "blur"}>
                      Blur
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="text-zinc-400">Intensity</label>
                    <span className="text-purple-400">{intensity}</span>
                  </div>
                  <input type="range" min={1} max={mode === "pixelate" ? 50 : 30} value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))} aria-label="Effect intensity" />
                  <p className="text-zinc-500 text-[10px] mt-1 text-center">Drag on the image to apply effect</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button onClick={undo} disabled={regions.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 text-white text-sm transition-all">
                  <RotateCcw className="w-4 h-4" /> Undo
                </button>
                <button onClick={() => { setFile(null); setImgUrl(null); setRegions([]); }}
                  className="px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all text-sm" aria-label="Reset">
                  Reset
                </button>
              </div>
              <button onClick={download} disabled={processing || regions.length === 0}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow mt-2">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : <><Download className="w-4 h-4" /> Download Image</>}
              </button>
            </div>
          </div>

          {/* Canvas area */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <MousePointer2 className="w-4 h-4 text-purple-400" />
                  Draw over sensitive areas
                </h3>
                <span className="text-xs px-2 py-1 bg-white/5 rounded-md text-zinc-400">
                  {regions.length} region{regions.length !== 1 ? "s" : ""}
                </span>
              </div>
              
              <div className="flex-1 bg-black/50 rounded-xl overflow-hidden flex items-center justify-center relative touch-none"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff06'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff06'/%3E%3C/svg%3E\")" }}>
                <canvas
                  ref={canvasRef}
                  onMouseDown={handlePointerDown}
                  onMouseMove={handlePointerMove}
                  onMouseUp={handlePointerUp}
                  onMouseLeave={handlePointerUp}
                  onTouchStart={handlePointerDown}
                  onTouchMove={handlePointerMove}
                  onTouchEnd={handlePointerUp}
                  className="max-w-full max-h-[60vh] object-contain cursor-crosshair touch-none select-none"
                  style={{ touchAction: "none" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, Sparkles, Info } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

// Pure CSS/canvas-based background removal using color similarity thresholding
// For production, integrate @imgly/background-removal or rembg WASM

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function floodFill(
  data: Uint8ClampedArray, w: number, h: number,
  startX: number, startY: number, threshold: number
) {
  const idx = (y: number, x: number) => (y * w + x) * 4;
  const start = idx(startY, startX);
  const [sr, sg, sb] = [data[start], data[start + 1], data[start + 2]];
  const visited = new Uint8Array(w * h);
  const queue: number[] = [startY * w + startX];
  visited[startY * w + startX] = 1;

  while (queue.length) {
    const pos = queue.pop()!;
    const y = Math.floor(pos / w);
    const x = pos % w;
    const i = idx(y, x);
    data[i + 3] = 0; // make transparent

    for (const [dy, dx] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const ny = y + dy, nx = x + dx;
      if (ny < 0 || ny >= h || nx < 0 || nx >= w) continue;
      const npos = ny * w + nx;
      if (visited[npos]) continue;
      const ni = idx(ny, nx);
      if (colorDist(data[ni], data[ni + 1], data[ni + 2], sr, sg, sb) <= threshold) {
        visited[npos] = 1;
        queue.push(npos);
      }
    }
  }
}

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState<"flood" | "color">("flood");
  const [threshold, setThreshold] = useState(30);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [addBg, setAddBg] = useState(false);
  const [samplePoint, setSamplePoint] = useState<{ x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    setSamplePoint(null);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    const img = new Image();
    img.onload = () => setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
  }, []);

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imgRef.current || !imgNatural.w) return;
    const rect = imgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * imgNatural.w);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * imgNatural.h);
    setSamplePoint({ x, y });
  };

  const removeBackground = async () => {
    if (!file || !imgUrl || !imgNatural.w) return;
    setProcessing(true);

    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));

    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    if (method === "flood") {
      const sp = samplePoint ?? { x: 0, y: 0 };
      // Remove from clicked point
      floodFill(data, canvas.width, canvas.height, sp.x, sp.y, threshold);
      // Also try corners for typical white/solid backgrounds
      if (!samplePoint) {
        const corners = [[0, 0], [canvas.width - 1, 0], [0, canvas.height - 1], [canvas.width - 1, canvas.height - 1]];
        for (const [cx, cy] of corners) {
          floodFill(data, canvas.width, canvas.height, cx, cy, threshold);
        }
      }
    } else {
      // Color-key removal
      const [tr, tg, tb] = [
        parseInt(bgColor.slice(1, 3), 16),
        parseInt(bgColor.slice(3, 5), 16),
        parseInt(bgColor.slice(5, 7), 16),
      ];
      for (let i = 0; i < data.length; i += 4) {
        if (colorDist(data[i], data[i + 1], data[i + 2], tr, tg, tb) <= threshold) {
          data[i + 3] = 0;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Optionally add a new solid background
    if (addBg) {
      const tmpCanvas = document.createElement("canvas");
      tmpCanvas.width = canvas.width;
      tmpCanvas.height = canvas.height;
      const tmpCtx = tmpCanvas.getContext("2d")!;
      tmpCtx.fillStyle = bgColor;
      tmpCtx.fillRect(0, 0, tmpCanvas.width, tmpCanvas.height);
      tmpCtx.drawImage(canvas, 0, 0);
      setOutputUrl(tmpCanvas.toDataURL("image/png"));
    } else {
      setOutputUrl(canvas.toDataURL("image/png"));
    }
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    downloadBlob(dataURLtoBlob(outputUrl), "pixelforge-no-bg.png");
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
            {/* Method */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3">Removal Method</h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button onClick={() => setMethod("flood")}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${method === "flood" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white border border-white/5"}`}
                  aria-pressed={method === "flood"}>
                  Click to Remove
                </button>
                <button onClick={() => setMethod("color")}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${method === "color" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white border border-white/5"}`}
                  aria-pressed={method === "color"}>
                  Color Key
                </button>
              </div>

              <div className="flex items-start gap-2 p-3 bg-blue-500/8 border border-blue-500/20 rounded-lg text-xs text-blue-300">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                {method === "flood"
                  ? "Click a background area on your image to remove that color region. Works best with solid backgrounds."
                  : "Set the exact background color to remove. Best for images with a known solid background color."
                }
              </div>
            </div>

            {/* Threshold */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex justify-between mb-2">
                <label className="text-white font-semibold text-sm">Color Tolerance</label>
                <span className="text-purple-400 font-bold">{threshold}</span>
              </div>
              <input type="range" min={5} max={100} value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))} aria-label="Color tolerance" />
              <div className="flex justify-between text-zinc-600 text-xs mt-1">
                <span>Precise</span>
                <span>Aggressive</span>
              </div>

              {method === "color" && (
                <div className="mt-3 flex items-center gap-3">
                  <label className="text-zinc-400 text-sm">BG Color to Remove:</label>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer" aria-label="Background color to remove" />
                  <span className="text-zinc-500 text-xs">{bgColor}</span>
                </div>
              )}
            </div>

            {/* New background */}
            <div className="glass-card rounded-2xl p-4">
              <label className="flex items-center gap-2 cursor-pointer mb-3">
                <input type="checkbox" checked={addBg} onChange={(e) => setAddBg(e.target.checked)}
                  className="accent-purple-500" aria-label="Add new background color" />
                <span className="text-white text-sm font-medium">Replace with new background</span>
              </label>
              {addBg && (
                <div className="flex items-center gap-3">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer" aria-label="New background color" />
                  <span className="text-zinc-400 text-sm">{bgColor}</span>
                </div>
              )}
            </div>

            {samplePoint && (
              <div className="glass-card rounded-xl p-3 border border-purple-500/20 bg-purple-500/5">
                <p className="text-purple-300 text-xs">
                  ✓ Sample point set at ({samplePoint.x}, {samplePoint.y}) — click Remove Background
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={removeBackground} disabled={processing || (method === "flood" && !samplePoint)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Removing…</>
                  : <><Sparkles className="w-4 h-4" /> Remove Background</>}
              </button>
              <button onClick={() => { setFile(null); setImgUrl(null); setOutputUrl(null); setSamplePoint(null); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Image interaction area */}
          <div className="lg:col-span-3 space-y-4">
            {method === "flood" && !outputUrl && (
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Click background to sample color
                </h3>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={imgRef} src={imgUrl!} alt="Click to sample background"
                  className="w-full rounded-xl cursor-crosshair"
                  onClick={handleImageClick}
                />
                {samplePoint && (
                  <p className="text-zinc-500 text-xs mt-2">
                    Sample: ({samplePoint.x}, {samplePoint.y}) — adjust tolerance if needed, then click Remove Background
                  </p>
                )}
              </div>
            )}

            <AnimatePresence>
              {outputUrl && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-2xl p-5">
                  <h3 className="text-white font-semibold mb-3">Result</h3>
                  <div className="rounded-xl overflow-hidden"
                    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23888'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23888'/%3E%3Crect x='10' y='0' width='10' height='10' fill='%23ccc'/%3E%3Crect x='0' y='10' width='10' height='10' fill='%23ccc'/%3E%3C/svg%3E\")" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={outputUrl} alt="Background removed" className="w-full object-contain" />
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={download}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                      <Download className="w-4 h-4" /> Download PNG (Transparent)
                    </button>
                    <button onClick={() => { setOutputUrl(null); setSamplePoint(null); }}
                      className="px-4 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all text-sm">
                      Try Again
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

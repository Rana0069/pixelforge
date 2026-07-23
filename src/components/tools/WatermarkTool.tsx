"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, Type, Image as ImageIcon, Move } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

type WatermarkType = "text" | "image";
type Position = "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";

export function WatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [type, setType] = useState<WatermarkType>("text");
  
  // Text state
  const [text, setText] = useState("PixelForge");
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState("#ffffff");
  
  // Image state
  const [wmUrl, setWmUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(20); // percentage of main image
  
  // Shared state
  const [opacity, setOpacity] = useState(50);
  const [position, setPosition] = useState<Position>("bottom-right");
  const [padding, setPadding] = useState(20);
  const [tiled, setTiled] = useState(false);
  const [rotation, setRotation] = useState(0);
  
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawWatermarkAtPos = async (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    width: number,
    height: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotation * Math.PI) / 180);

    if (type === "text" && text) {
      const scaledSize = Math.max(12, (fontSize / 1000) * Math.max(width, height));
      ctx.font = `bold ${scaledSize}px Inter, sans-serif`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = scaledSize * 0.05;
      ctx.strokeText(text, 0, 0);
      ctx.fillText(text, 0, 0);
    } else if (type === "image" && wmUrl) {
      const wmImg = new Image();
      wmImg.src = wmUrl;
      await new Promise((r) => (wmImg.onload = r));
      const wmScale = (scale / 100) * (width / wmImg.naturalWidth);
      const w = wmImg.naturalWidth * wmScale;
      const h = wmImg.naturalHeight * wmScale;
      ctx.drawImage(wmImg, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
  };

  const applyWatermark = useCallback(async (
    sourceUrl = imgUrl, 
    width = imgNatural.w, 
    height = imgNatural.h
  ) => {
    if (!sourceUrl || !width || !height || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;

    const img = new Image();
    img.src = sourceUrl;
    await new Promise((r) => (img.onload = r));
    ctx.drawImage(img, 0, 0);

    ctx.save();
    ctx.globalAlpha = opacity / 100;

    if (tiled) {
      const stepX = width / 4;
      const stepY = height / 4;
      for (let x = stepX / 2; x < width; x += stepX) {
        for (let y = stepY / 2; y < height; y += stepY) {
          await drawWatermarkAtPos(ctx, x, y, width, height);
        }
      }
    } else {
      let cx = width / 2;
      let cy = height / 2;
      const p = Math.max(10, (padding / 1000) * Math.max(width, height));

      let wW = 0, wH = 0;
      if (type === "text" && text) {
        const scaledSize = Math.max(12, (fontSize / 1000) * Math.max(width, height));
        ctx.font = `bold ${scaledSize}px Inter, sans-serif`;
        wW = ctx.measureText(text).width;
        wH = scaledSize;
      } else if (type === "image" && wmUrl) {
        const wmImg = new Image();
        wmImg.src = wmUrl;
        await new Promise((r) => (wmImg.onload = r));
        const wmScale = (scale / 100) * (width / wmImg.naturalWidth);
        wW = wmImg.naturalWidth * wmScale;
        wH = wmImg.naturalHeight * wmScale;
      }

      if (position === "top-left") { cx = p + wW / 2; cy = p + wH / 2; }
      else if (position === "top-right") { cx = width - p - wW / 2; cy = p + wH / 2; }
      else if (position === "bottom-left") { cx = p + wW / 2; cy = height - p - wH / 2; }
      else if (position === "bottom-right") { cx = width - p - wW / 2; cy = height - p - wH / 2; }
      
      await drawWatermarkAtPos(ctx, cx, cy, width, height);
    }

    ctx.restore();
    setOutputUrl(canvas.toDataURL("image/jpeg", 0.92));
  }, [imgUrl, imgNatural, type, text, fontSize, color, wmUrl, scale, opacity, position, padding, tiled, rotation]);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    const img = new Image();
    img.onload = () => {
      setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
      applyWatermark(url, img.naturalWidth, img.naturalHeight);
    };
    img.src = url;
  }, [applyWatermark]);

  const handleWmFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setWmUrl(URL.createObjectURL(f));
    }
  };

  // Debounce preview updates
  useEffect(() => {
    const t = setTimeout(() => {
      if (imgUrl) applyWatermark();
    }, 150);
    return () => clearTimeout(t);
  }, [applyWatermark, imgUrl]);

  const download = () => {
    if (!outputUrl) return;
    downloadBlob(dataURLtoBlob(outputUrl), "pixelforge-watermarked.jpg");
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload an image to add a watermark" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card rounded-2xl p-4">
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={() => setType("text")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${type === "text" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                  aria-pressed={type === "text"}
                >
                  <Type className="w-3.5 h-3.5" /> Text
                </button>
                <button
                  onClick={() => setType("image")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${type === "image" ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                  aria-pressed={type === "image"}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Image
                </button>
              </div>

              {type === "text" ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                    placeholder="Watermark text"
                  />
                  <div>
                    <label className="text-zinc-400 text-xs block mb-1">Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer"
                      />
                      <span className="text-zinc-400 text-xs font-mono">{color}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-zinc-400 text-xs block mb-1">Size: {fontSize}</label>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleWmFile}
                    className="w-full text-xs text-zinc-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-purple-600 file:text-white"
                  />
                  {wmUrl && (
                    <div>
                      <label className="text-zinc-400 text-xs block mb-1">Scale: {scale}%</label>
                      <input
                        type="range"
                        min={5}
                        max={100}
                        value={scale}
                        onChange={(e) => setScale(Number(e.target.value))}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl p-4 space-y-4">
              <div>
                <label className="text-zinc-400 text-xs block mb-1">Opacity: {opacity}%</label>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="text-zinc-400 text-xs block mb-1">Padding: {padding}px</label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={padding}
                  onChange={(e) => setPadding(Number(e.target.value))}
                />
              </div>
              
              <div>
                <label className="text-zinc-400 text-xs block mb-1">Rotation: {rotation}°</label>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer mb-2">
                  <input
                    type="checkbox"
                    checked={tiled}
                    onChange={(e) => setTiled(e.target.checked)}
                    className="accent-purple-500"
                  />
                  <span className="text-white text-sm">Tile Watermark</span>
                </label>
              </div>

              {!tiled && (
                <div>
                  <label className="text-zinc-400 text-xs block mb-2">Position</label>
                  <div className="grid grid-cols-3 gap-1 aspect-square max-w-[120px] mx-auto bg-white/5 p-1 rounded-xl">
                    {(["top-left", "top-right", "center", "bottom-left", "bottom-right"] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPosition(p)}
                        className={`rounded-md transition-all ${position === p ? "bg-purple-500" : "bg-white/10 hover:bg-white/20"}`}
                        aria-label={`Position ${p}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => { setFile(null); setImgUrl(null); setOutputUrl(null); }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
              <button
                onClick={download}
                disabled={!outputUrl}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow"
              >
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          </div>

          {/* Preview area */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Move className="w-4 h-4 text-purple-400" />
                  Live Preview
                </h3>
              </div>
              
              <div
                className="flex-1 bg-black/50 rounded-xl overflow-hidden flex items-center justify-center relative touch-none min-h-[350px]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff06'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff06'/%3E%3C/svg%3E\")" }}
              >
                {outputUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={outputUrl} alt="Watermark preview" className="max-w-full max-h-[60vh] object-contain shadow-2xl" />
                ) : (
                  <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

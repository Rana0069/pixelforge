"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { RotateCcw, Copy, Check } from "lucide-react";

interface PickedColor {
  hex: string; rgb: string; hsl: string;
  r: number; g: number; b: number;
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
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function ColorPickerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [picked, setPicked] = useState<PickedColor | null>(null);
  const [history, setHistory] = useState<PickedColor[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const displayRef = useRef<HTMLImageElement>(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPicked(null);
    setHistory([]);
    const url = URL.createObjectURL(f);
    setImgUrl(url);
    const img = new Image();
    img.onload = () => setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!displayRef.current || !canvasRef.current || !imgNatural.w) return;
    const rect = displayRef.current.getBoundingClientRect();
    const scaleX = imgNatural.w / rect.width;
    const scaleY = imgNatural.h / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);

    // Draw to canvas to get pixel data
    const canvas = canvasRef.current;
    canvas.width = imgNatural.w;
    canvas.height = imgNatural.h;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.src = imgUrl!;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
    const { h, s, l } = rgbToHsl(r, g, b);
    const color: PickedColor = {
      hex, rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${h}, ${s}%, ${l}%)`, r, g, b,
    };
    setPicked(color);
    setHistory((prev) => [color, ...prev.slice(0, 19)]);
  };

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-3">Click anywhere on the image to pick a color</h3>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={displayRef} src={imgUrl!} alt="Color picker source"
                  className="w-full rounded-xl cursor-crosshair"
                  onClick={handleClick}
                  draggable={false}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {picked ? (
              <div className="glass-card rounded-2xl overflow-hidden">
                {/* Color swatch */}
                <div className="h-24" style={{ background: picked.hex }} aria-label={`Color: ${picked.hex}`} />
                <div className="p-4 space-y-2">
                  {[
                    { label: "HEX", value: picked.hex },
                    { label: "RGB", value: picked.rgb },
                    { label: "HSL", value: picked.hsl },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between px-3 py-2 bg-white/4 rounded-lg">
                      <div>
                        <span className="text-zinc-500 text-xs">{label} </span>
                        <span className="text-white text-sm font-mono">{value}</span>
                      </div>
                      <button onClick={() => copy(value, label)}
                        className="text-zinc-500 hover:text-purple-400 transition-colors p-1"
                        aria-label={`Copy ${label} value`}>
                        {copied === label ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-8 text-center text-zinc-600">
                <div className="w-12 h-12 rounded-full bg-zinc-800 mx-auto mb-3 flex items-center justify-center text-2xl">🎨</div>
                <p className="text-sm">Click on the image to pick a color</p>
              </div>
            )}

            {/* History */}
            {history.length > 0 && (
              <div className="glass-card rounded-2xl p-4">
                <h3 className="text-white font-semibold text-sm mb-3">Color History</h3>
                <div className="grid grid-cols-5 gap-1.5">
                  {history.map((c, i) => (
                    <button key={i} onClick={() => setPicked(c)}
                      className="w-full aspect-square rounded-lg border border-white/10 hover:scale-110 transition-transform"
                      style={{ background: c.hex }}
                      title={c.hex}
                      aria-label={`Select color ${c.hex}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => { setFile(null); setImgUrl(null); setPicked(null); setHistory([]); }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all text-sm">
              <RotateCcw className="w-4 h-4" /> Pick from different image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

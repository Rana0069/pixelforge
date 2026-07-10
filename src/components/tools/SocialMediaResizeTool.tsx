"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2 } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

const PLATFORMS = [
  {
    platform: "Instagram",
    emoji: "📷",
    color: "#E1306C",
    sizes: [
      { name: "Square Post", w: 1080, h: 1080, note: "1:1" },
      { name: "Portrait Post", w: 1080, h: 1350, note: "4:5" },
      { name: "Story / Reel", w: 1080, h: 1920, note: "9:16" },
      { name: "Landscape Post", w: 1080, h: 566, note: "1.91:1" },
    ],
  },
  {
    platform: "YouTube",
    emoji: "▶️",
    color: "#FF0000",
    sizes: [
      { name: "Thumbnail", w: 1280, h: 720, note: "16:9" },
      { name: "Channel Art", w: 2560, h: 1440, note: "16:9" },
      { name: "Profile Photo", w: 800, h: 800, note: "1:1" },
      { name: "Video Cover", w: 1280, h: 720, note: "16:9" },
    ],
  },
  {
    platform: "Twitter/X",
    emoji: "𝕏",
    color: "#1DA1F2",
    sizes: [
      { name: "Profile Photo", w: 400, h: 400, note: "1:1" },
      { name: "Header/Banner", w: 1500, h: 500, note: "3:1" },
      { name: "In-feed Image", w: 1200, h: 675, note: "16:9" },
    ],
  },
  {
    platform: "Facebook",
    emoji: "📘",
    color: "#1877F2",
    sizes: [
      { name: "Profile Photo", w: 180, h: 180, note: "1:1" },
      { name: "Cover Photo", w: 820, h: 312, note: "~2.63:1" },
      { name: "Post Image", w: 1200, h: 630, note: "~1.9:1" },
      { name: "Event Cover", w: 1920, h: 1080, note: "16:9" },
    ],
  },
  {
    platform: "LinkedIn",
    emoji: "💼",
    color: "#0077B5",
    sizes: [
      { name: "Profile Photo", w: 400, h: 400, note: "1:1" },
      { name: "Banner", w: 1584, h: 396, note: "4:1" },
      { name: "Post Image", w: 1200, h: 627, note: "~1.91:1" },
      { name: "Company Logo", w: 300, h: 300, note: "1:1" },
    ],
  },
  {
    platform: "Pinterest",
    emoji: "📌",
    color: "#E60023",
    sizes: [
      { name: "Standard Pin", w: 1000, h: 1500, note: "2:3" },
      { name: "Square Pin", w: 1000, h: 1000, note: "1:1" },
      { name: "Long Pin", w: 1000, h: 2100, note: "1:2.1" },
    ],
  },
  {
    platform: "TikTok",
    emoji: "🎵",
    color: "#010101",
    sizes: [
      { name: "Video Cover", w: 1080, h: 1920, note: "9:16" },
      { name: "Profile Photo", w: 200, h: 200, note: "1:1" },
    ],
  },
  {
    platform: "Snapchat",
    emoji: "👻",
    color: "#FFFC00",
    sizes: [
      { name: "Story", w: 1080, h: 1920, note: "9:16" },
      { name: "Spotlight", w: 1080, h: 1920, note: "9:16" },
    ],
  },
];

type FitMode = "cover" | "contain" | "stretch";

export function SocialMediaResizeTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [activePlatform, setActivePlatform] = useState("Instagram");
  const [fitMode, setFitMode] = useState<FitMode>("cover");
  const [bgColor, setBgColor] = useState("#000000");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<{ name: string; w: number; h: number; dataUrl: string }[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setResults([]);
    setSelectedSizes([]);
    setImgUrl(URL.createObjectURL(f));
  }, []);

  const platform = PLATFORMS.find((p) => p.platform === activePlatform)!;

  const toggleSize = (name: string) =>
    setSelectedSizes((prev) => prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]);

  const processAll = async () => {
    if (!file || !imgUrl) return;
    setProcessing(true);
    const sizesToProcess = selectedSizes.length > 0
      ? platform.sizes.filter((s) => selectedSizes.includes(s.name))
      : platform.sizes;

    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));

    const outputs: { name: string; w: number; h: number; dataUrl: string }[] = [];
    const canvas = canvasRef.current!;

    for (const size of sizesToProcess) {
      canvas.width = size.w;
      canvas.height = size.h;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (fitMode === "cover") {
        const scale = Math.max(size.w / img.naturalWidth, size.h / img.naturalHeight);
        const sw = img.naturalWidth * scale;
        const sh = img.naturalHeight * scale;
        ctx.drawImage(img, (size.w - sw) / 2, (size.h - sh) / 2, sw, sh);
      } else if (fitMode === "contain") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, size.w, size.h);
        const scale = Math.min(size.w / img.naturalWidth, size.h / img.naturalHeight);
        const sw = img.naturalWidth * scale;
        const sh = img.naturalHeight * scale;
        ctx.drawImage(img, (size.w - sw) / 2, (size.h - sh) / 2, sw, sh);
      } else {
        ctx.drawImage(img, 0, 0, size.w, size.h);
      }

      outputs.push({ name: size.name, w: size.w, h: size.h, dataUrl: canvas.toDataURL("image/jpeg", 0.92) });
    }
    setResults(outputs);
    setProcessing(false);
  };

  const downloadSingle = (r: typeof results[0]) => {
    downloadBlob(dataURLtoBlob(r.dataUrl), `pixelforge-${r.name.replace(/\s/g, "-").toLowerCase()}-${r.w}x${r.h}.jpg`);
  };

  const downloadAll = () => results.forEach(downloadSingle);

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="space-y-5">
          {/* Platform tabs */}
          <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Social media platform">
            {PLATFORMS.map((p) => (
              <button key={p.platform} onClick={() => { setActivePlatform(p.platform); setResults([]); setSelectedSizes([]); }}
                role="tab" aria-selected={activePlatform === p.platform}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                  activePlatform === p.platform
                    ? "text-white border-white/10"
                    : "bg-white/3 text-zinc-400 hover:text-white border-white/5"
                }`}
                style={activePlatform === p.platform ? { background: `${p.color}20`, borderColor: `${p.color}40`, color: "white" } : {}}
              >
                <span>{p.emoji}</span>
                {p.platform}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Sizes */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-3">{activePlatform} Sizes</h3>
                <div className="space-y-2">
                  {platform.sizes.map((size) => (
                    <label key={size.name}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
                        selectedSizes.includes(size.name)
                          ? "border-purple-500/40 bg-purple-500/8"
                          : "border-white/5 bg-white/3 hover:bg-white/5"
                      }`}>
                      <input type="checkbox" checked={selectedSizes.includes(size.name)}
                        onChange={() => toggleSize(size.name)}
                        className="accent-purple-500" aria-label={`${size.name} (${size.w}×${size.h})`} />
                      <div className="flex-1">
                        <span className="text-white text-sm font-medium">{size.name}</span>
                        <span className="text-zinc-500 text-xs ml-2">{size.note}</span>
                      </div>
                      <span className="text-zinc-500 text-xs">{size.w}×{size.h}</span>
                    </label>
                  ))}
                </div>
                <p className="text-zinc-600 text-xs mt-2">Leave all unchecked to process all sizes</p>
              </div>

              {/* Fit mode */}
              <div className="glass-card rounded-2xl p-4">
                <h3 className="text-white font-semibold text-sm mb-3">Fit Mode</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(["cover", "contain", "stretch"] as FitMode[]).map((m) => (
                    <button key={m} onClick={() => setFitMode(m)}
                      className={`py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                        fitMode === m ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
                      }`}
                      aria-pressed={fitMode === m}>
                      {m}
                    </button>
                  ))}
                </div>
                {fitMode === "contain" && (
                  <div className="mt-3 flex items-center gap-2">
                    <label className="text-zinc-400 text-xs">Background:</label>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer" aria-label="Background color" />
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button onClick={processAll} disabled={processing}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                  {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : "Resize for " + activePlatform}
                </button>
                <button onClick={() => { setFile(null); setImgUrl(null); setResults([]); }}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Results ({results.length})</h3>
                  {results.length > 0 && (
                    <button onClick={downloadAll}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600/20 text-green-400 border border-green-500/20 text-xs hover:bg-green-600/30 transition-all">
                      <Download className="w-3 h-3" /> Download All
                    </button>
                  )}
                </div>

                {results.length === 0 ? (
                  <div className="text-center py-12 text-zinc-600">
                    <p className="text-sm">{processing ? "Processing…" : "Select sizes and click Resize"}</p>
                    {processing && <Loader2 className="w-8 h-8 animate-spin mx-auto mt-3 text-purple-400" />}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {results.map((r) => (
                      <motion.div key={r.name} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="glass-card rounded-xl overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.dataUrl} alt={r.name} className="w-full object-cover"
                          style={{ maxHeight: 120, objectFit: "cover" }} />
                        <div className="p-3 flex items-center justify-between">
                          <div>
                            <p className="text-white text-xs font-medium">{r.name}</p>
                            <p className="text-zinc-500 text-[10px]">{r.w}×{r.h}</p>
                          </div>
                          <button onClick={() => downloadSingle(r)}
                            className="p-1.5 rounded-lg bg-purple-500/15 text-purple-400 hover:bg-purple-500/25 transition-all"
                            aria-label={`Download ${r.name}`}>
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

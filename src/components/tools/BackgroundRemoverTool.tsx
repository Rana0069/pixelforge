"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import {
  Download,
  RotateCcw,
  Loader2,
  Sparkles,
  Palette,
  CheckCircle2,
  Zap,
  AlertCircle,
  Cloud,
  Monitor,
} from "lucide-react";
import { downloadBlob } from "@/lib/utils";

type Stage = "idle" | "processing" | "done" | "error";
type ProcessingMode = "api" | "browser";

const BG_PRESETS = [
  { label: "Transparent", value: "transparent" },
  { label: "White", value: "#ffffff" },
  { label: "Black", value: "#000000" },
  { label: "Gray", value: "#6b7280" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Green", value: "#22c55e" },
  { label: "Red", value: "#ef4444" },
  { label: "Yellow", value: "#eab308" },
  { label: "Purple", value: "#8b5cf6" },
  { label: "Pink", value: "#ec4899" },
  { label: "Custom", value: "custom" },
];

// ─── Browser fallback: downscale for faster WASM inference ───
const FAST_MAX_DIM = 1024;

function downscaleImage(file: File | Blob, maxDim: number): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (w <= maxDim && h <= maxDim) { resolve(file); return; }
      const scale = maxDim / Math.max(w, h);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => resolve(blob || file), "image/png", 1);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// ─── Module-level cache for browser-based removal ───
let _bgModule: typeof import("@imgly/background-removal") | null = null;
let _preloadPromise: Promise<void> | null = null;

async function getModule() {
  if (!_bgModule) _bgModule = await import("@imgly/background-removal");
  return _bgModule;
}

function startPreload() {
  if (_preloadPromise) return _preloadPromise;
  _preloadPromise = (async () => {
    try {
      const mod = await getModule();
      await mod.preload({ model: "isnet_quint8", device: "gpu", proxyToWorker: true });
    } catch { /* best-effort */ }
  })();
  return _preloadPromise;
}

// ─── Server API removal (fast, precise — like remove.bg) ───
async function removeViaApi(file: File): Promise<Blob | null> {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch("/api/remove-bg", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) return null; // Fall back to browser

    const blob = await res.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null; // Network error → fall back
  }
}

// ─── Browser-based removal (unlimited, private, slower) ───
async function removeViaBrowser(
  file: File | Blob,
  onProgress: (pct: number) => void
): Promise<Blob> {
  const optimized = await downscaleImage(file, FAST_MAX_DIM);
  onProgress(15);

  const mod = await getModule();
  onProgress(25);

  const blob = await mod.removeBackground(optimized, {
    device: "gpu",
    model: "isnet_quint8",
    proxyToWorker: true,
    progress: (_key: string, current: number, total: number) => {
      if (total > 0) {
        onProgress(Math.min(95, 25 + Math.round((current / total) * 70)));
      }
    },
    output: { format: "image/png", quality: 0.9 },
  });

  return blob;
}

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [stageMsg, setStageMsg] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [selectedBg, setSelectedBg] = useState("transparent");
  const [customColor, setCustomColor] = useState("#8b5cf6");
  const [compositeUrl, setCompositeUrl] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [usedMode, setUsedMode] = useState<ProcessingMode | null>(null);

  const prevImgUrlRef = useRef<string | null>(null);
  const prevOutputUrlRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);

  // Preload browser model in background on mount
  useEffect(() => { startPreload(); }, []);

  const startTimer = useCallback(() => {
    startTimeRef.current = performance.now();
    setElapsed(0);
    timerRef.current = setInterval(() => {
      setElapsed(Math.round((performance.now() - startTimeRef.current) / 100) / 10);
    }, 100);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setElapsed(Math.round((performance.now() - startTimeRef.current) / 100) / 10);
  }, []);

  const handleFile = useCallback((f: File) => {
    if (prevImgUrlRef.current) URL.revokeObjectURL(prevImgUrlRef.current);
    if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
    setFile(f);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    setProgressPct(0);
    setElapsed(null);
    setUsedMode(null);
    const url = URL.createObjectURL(f);
    prevImgUrlRef.current = url;
    setImgUrl(url);
    startPreload();
  }, []);

  const applyBackground = useCallback(async (transparentUrl: string, bg: string) => {
    const img = new Image();
    img.src = transparentUrl;
    await new Promise((r) => (img.onload = r));
    if (bg === "transparent") { setCompositeUrl(transparentUrl); return; }
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    setCompositeUrl(canvas.toDataURL("image/jpeg", 0.92));
  }, []);

  // ─── Main removal: API first → browser fallback ───
  const removeBackground = async () => {
    if (!file) return;

    setStage("processing");
    setProgressPct(10);
    startTimer();

    // STEP 1: Try the fast server API (like remove.bg)
    setStageMsg("⚡ Removing background (server AI)…");
    setProgressPct(30);
    const apiResult = await removeViaApi(file);

    if (apiResult) {
      // API succeeded — fast path!
      setProgressPct(100);
      stopTimer();
      setUsedMode("api");
      setOutputBlob(apiResult);

      if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
      const url = URL.createObjectURL(apiResult);
      prevOutputUrlRef.current = url;
      setOutputUrl(url);
      setStage("done");
      await applyBackground(url, selectedBg === "custom" ? customColor : selectedBg);
      return;
    }

    // STEP 2: API unavailable → fall back to browser-based
    setStageMsg("Processing in browser…");
    setUsedMode("browser");

    try {
      const blob = await removeViaBrowser(file, (pct) => {
        setProgressPct(pct);
        if (pct < 25) setStageMsg("Optimizing image…");
        else if (pct < 50) setStageMsg("Loading AI model…");
        else setStageMsg("Removing background…");
      });

      setProgressPct(100);
      stopTimer();
      setOutputBlob(blob);

      if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
      const url = URL.createObjectURL(blob);
      prevOutputUrlRef.current = url;
      setOutputUrl(url);
      setStage("done");
      await applyBackground(url, selectedBg === "custom" ? customColor : selectedBg);
    } catch (err) {
      console.error("BG removal error:", err);
      stopTimer();
      setStageMsg("Error removing background. Try a different image.");
      setStage("error");
    }
  };

  const handleBgChange = async (val: string) => {
    setSelectedBg(val);
    if (outputUrl && val !== "custom") await applyBackground(outputUrl, val);
  };

  const handleCustomColor = async (val: string) => {
    setCustomColor(val);
    if (outputUrl) await applyBackground(outputUrl, val);
  };

  const download = () => {
    if (!compositeUrl) return;
    if (selectedBg === "transparent" && outputBlob) {
      downloadBlob(outputBlob, "pixelforge-no-bg.png");
    } else {
      fetch(compositeUrl).then((r) => r.blob()).then((b) =>
        downloadBlob(b, `pixelforge-no-bg.${selectedBg === "transparent" ? "png" : "jpg"}`)
      );
    }
  };

  const reset = () => {
    if (prevImgUrlRef.current) URL.revokeObjectURL(prevImgUrlRef.current);
    if (prevOutputUrlRef.current) URL.revokeObjectURL(prevOutputUrlRef.current);
    prevImgUrlRef.current = null;
    prevOutputUrlRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    setFile(null);
    setImgUrl(null);
    setOutputBlob(null);
    setOutputUrl(null);
    setCompositeUrl(null);
    setStage("idle");
    setStageMsg("");
    setProgressPct(0);
    setElapsed(null);
    setUsedMode(null);
  };

  const isProcessing = stage === "processing";

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload an image to remove its background instantly" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ─── Sidebar Controls ─── */}
          <div className="lg:col-span-1 space-y-4">
            {/* Background picker — after done */}
            {stage === "done" && (
              <div className="glass-card rounded-2xl p-4">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                  <Palette className="w-4 h-4 text-purple-400" />
                  New Background
                </h3>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {BG_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => p.value === "custom" ? setSelectedBg("custom") : handleBgChange(p.value)}
                      className={`relative py-1.5 px-1 rounded-lg text-[10px] font-medium transition-all border ${
                        selectedBg === p.value
                          ? "border-purple-500 bg-purple-500/20 text-white"
                          : "border-white/5 bg-white/5 text-zinc-400 hover:text-white hover:border-white/20"
                      }`}
                    >
                      {p.value !== "transparent" && p.value !== "custom" && (
                        <span className="block w-3 h-3 rounded-full mx-auto mb-1 border border-white/10" style={{ backgroundColor: p.value }} />
                      )}
                      {p.value === "transparent" && (
                        <span className="block w-3 h-3 rounded-full mx-auto mb-1 border border-white/20"
                          style={{ background: "repeating-conic-gradient(#888 0% 25%, #ccc 0% 50%) 0/4px 4px" }} />
                      )}
                      {p.label}
                    </button>
                  ))}
                </div>
                {selectedBg === "custom" && (
                  <div className="flex items-center gap-2 mt-2">
                    <input type="color" value={customColor} onChange={(e) => handleCustomColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer flex-shrink-0" aria-label="Custom background color" />
                    <span className="text-zinc-400 text-xs font-mono">{customColor}</span>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-2">
              {stage !== "done" && (
                <button
                  onClick={removeBackground}
                  disabled={isProcessing}
                  id="remove-bg-btn"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-all btn-glow shadow-lg shadow-purple-600/30"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                  ) : (
                    <><Zap className="w-4 h-4 text-amber-300" /> Remove Background — Instant AI</>
                  )}
                </button>
              )}

              {stage === "done" && (
                <>
                  <button onClick={download}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all shadow-lg shadow-green-600/30">
                    <Download className="w-4 h-4" />
                    Download {selectedBg === "transparent" ? "PNG (Transparent)" : "Image"}
                  </button>

                  {elapsed !== null && (
                    <div className="flex items-center justify-center gap-2 text-xs font-medium py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <Zap className="w-3.5 h-3.5" />
                      Done in {elapsed}s
                      {usedMode === "api" && <span className="text-emerald-500/70">• Server AI</span>}
                      {usedMode === "browser" && <span className="text-emerald-500/70">• Browser AI</span>}
                    </div>
                  )}
                </>
              )}

              <button onClick={reset}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-sm transition-all border border-white/5">
                <RotateCcw className="w-4 h-4" /> Upload New Image
              </button>
            </div>

            {/* Info */}
            <div className="glass-card rounded-xl p-3 text-xs text-zinc-500 space-y-1.5">
              <p className="flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" /> Server AI for max speed &amp; quality
              </p>
              <p className="flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" /> Browser AI fallback (no uploads)
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Works on people, objects &amp; products
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> Free &amp; unlimited
              </p>
            </div>
          </div>

          {/* ─── Main Preview Area ─── */}
          <div className="lg:col-span-3 space-y-4">
            {/* Processing overlay */}
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card rounded-2xl p-6 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-7 h-7 text-purple-400 animate-pulse" />
                  </div>
                  <p className="text-white font-semibold mb-1">{stageMsg}</p>
                  <p className="text-zinc-400 text-xs mb-4">
                    {usedMode === "browser"
                      ? "🖥️ Running in browser (no server needed)"
                      : "⚡ Using server AI for best speed & quality"}
                    {elapsed !== null && ` • ${elapsed}s`}
                  </p>
                  <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 rounded-full"
                      initial={{ width: "5%" }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs text-zinc-400 mt-2">
                    <span>Progress</span>
                    <span className="font-mono">{progressPct}%</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            {stage === "error" && (
              <div className="glass-card border-red-500/30 rounded-2xl p-6 text-center text-red-400 space-y-3">
                <AlertCircle className="w-8 h-8 mx-auto text-red-400" />
                <p className="font-medium text-white">{stageMsg}</p>
                <button onClick={removeBackground}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-xl text-xs font-semibold text-white transition-all">
                  Try Again
                </button>
              </div>
            )}

            {/* Before / After */}
            {!isProcessing && (
              <div className={`grid ${stage === "done" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"} gap-4`}>
                <div className="glass-card rounded-2xl overflow-hidden">
                  <p className="text-xs text-zinc-400 px-4 py-2 border-b border-white/5 font-medium">Original Image</p>
                  <div className="p-2 flex items-center justify-center min-h-[300px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl!} alt="Original" className="max-w-full max-h-[50vh] object-contain rounded-lg" />
                  </div>
                </div>

                {stage === "done" && compositeUrl && (
                  <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                    className="glass-card rounded-2xl overflow-hidden">
                    <p className="text-xs text-green-400 px-4 py-2 border-b border-white/5 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Background Removed
                      {elapsed !== null && <span className="ml-auto text-emerald-500 font-mono">{elapsed}s</span>}
                    </p>
                    <div className="p-2 flex items-center justify-center min-h-[300px]"
                      style={selectedBg === "transparent" ? {
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'20\'%3E%3Crect width=\'10\' height=\'10\' fill=\'%23333\'/%3E%3Crect x=\'10\' y=\'10\' width=\'10\' height=\'10\' fill=\'%23333\'/%3E%3Crect x=\'10\' y=\'0\' width=\'10\' height=\'10\' fill=\'%23222\'/%3E%3Crect x=\'0\' y=\'10\' width=\'10\' height=\'10\' fill=\'%23222\'/%3E%3C/svg%3E")',
                      } : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={compositeUrl} alt="Background removed" className="max-w-full max-h-[50vh] object-contain rounded-lg" />
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

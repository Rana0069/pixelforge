"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, ArrowDownUp, ArrowRight, FileText } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/utils";
import {
  EXPORT_FORMATS,
  PDF_SIZES,
  getExportFormat,
  exportImageToFormat,
  type PdfSize,
  type ExportImageResult,
} from "@/lib/imageExport";

type Mode = "lossy" | "lossless";

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ExportImageResult | null>(null);
  const [quality, setQuality] = useState(80);
  const [mode, setMode] = useState<Mode>("lossy");
  const [format, setFormat] = useState("image/jpeg");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [pdfSize, setPdfSize] = useState<PdfSize>("fit");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{ original: number; output: number } | null>(null);
  const [sliderX, setSliderX] = useState(50);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);

  const revokeIfBlobUrl = useCallback((url: string | null | undefined) => {
    if (url?.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeIfBlobUrl(originalUrl);
      revokeIfBlobUrl(result?.previewUrl);
    };
  }, [originalUrl, result?.previewUrl, revokeIfBlobUrl]);

  const handleFile = useCallback(
    (f: File) => {
      revokeIfBlobUrl(originalUrl);
      revokeIfBlobUrl(result?.previewUrl);
      setFile(f);
      setResult(null);
      setStats(null);
      setError(null);
      setOriginalUrl(URL.createObjectURL(f));
    },
    [originalUrl, result?.previewUrl, revokeIfBlobUrl]
  );

  const compress = async () => {
    if (!file || !canvasRef.current) return;
    setProcessing(true);
    setError(null);

    try {
      const exported = await exportImageToFormat({
        file,
        canvas: canvasRef.current,
        targetFormat: format,
        quality: mode === "lossless" ? 100 : quality,
        bgColor,
        pdfSize,
        lossyPngQuantize: mode === "lossy",
      });

      revokeIfBlobUrl(result?.previewUrl);
      setResult(exported);
      setStats({ original: file.size, output: exported.blob.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed. Please try another image.");
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    if (!result) return;
    downloadBlob(result.blob, `pixelforge-compressed.${result.ext}`);
  };

  const reset = () => {
    revokeIfBlobUrl(originalUrl);
    revokeIfBlobUrl(result?.previewUrl);
    setFile(null);
    setOriginalUrl(null);
    setResult(null);
    setStats(null);
    setError(null);
  };

  const currentFmt = getExportFormat(format);
  const isPDF = format === "application/pdf";
  const savings = stats
    ? Math.max(0, Math.round((1 - stats.output / stats.original) * 100))
    : 0;
  const sizeDiffPct = stats ? Math.round((1 - stats.output / stats.original) * 100) : 0;

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Mode */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Compression Mode</h3>
              <div className="grid grid-cols-2 gap-2">
                {(["lossy", "lossless"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${
                      mode === m
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                        : "bg-white/5 text-zinc-400 hover:text-white border border-white/5"
                    }`}
                    aria-pressed={mode === m}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="text-zinc-500 text-xs mt-2">
                {mode === "lossy"
                  ? "Smaller file size with adjustable quality"
                  : "Preserves 100% quality in your selected output format"}
              </p>
            </div>

            {/* Quality & Output Format */}
            <div className="glass-card rounded-2xl p-5 space-y-5">
              {mode === "lossy" && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">
                      {isPDF ? "Image Quality in PDF" : "Quality"}
                    </h3>
                    <span className="text-purple-400 font-bold text-lg">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    aria-label="Compression quality"
                    aria-valuemin={10}
                    aria-valuemax={100}
                    aria-valuenow={quality}
                  />
                  <div className="flex justify-between text-zinc-500 text-xs mt-1">
                    <span>Smaller file</span>
                    <span>Better quality</span>
                  </div>
                  {!currentFmt.supportsQuality && (
                    <p className="text-zinc-500 text-[11px] mt-2">
                      {currentFmt.label} uses fixed encoding; quality slider applies to JPG, PNG, WEBP, AVIF, and PDF.
                    </p>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold text-sm">Output Format</h3>
                  <span className="text-xs text-zinc-400">{currentFmt.label}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {EXPORT_FORMATS.map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setFormat(fmt.value)}
                      className={`p-2.5 rounded-xl text-left transition-all border ${
                        format === fmt.value
                          ? fmt.value === "application/pdf"
                            ? "bg-red-600/20 border-red-500/50 text-white"
                            : "bg-purple-600/20 border-purple-500/50 text-white"
                          : "bg-white/3 border-white/6 text-zinc-400 hover:text-white hover:border-white/12"
                      }`}
                      aria-pressed={format === fmt.value}
                    >
                      <span className="font-bold text-xs flex items-center gap-1">
                        {fmt.value === "application/pdf" && (
                          <FileText className="w-3 h-3 text-red-400" />
                        )}
                        {fmt.label}
                      </span>
                      <span className="block text-[10px] opacity-60 mt-0.5 truncate">{fmt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {isPDF && (
                <div>
                  <label className="text-white font-semibold text-sm block mb-2.5">
                    PDF Page Size
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PDF_SIZES.map((s) => (
                      <button
                        key={s.value}
                        onClick={() => setPdfSize(s.value)}
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-all border ${
                          pdfSize === s.value
                            ? "bg-red-600/20 border-red-500/50 text-white"
                            : "bg-white/5 border-white/8 text-zinc-400 hover:text-white"
                        }`}
                        aria-pressed={pdfSize === s.value}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(isPDF || !currentFmt.supportsTransparency) && (
                <div>
                  <label className="text-white font-semibold text-sm block mb-2">
                    Background Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-white/10"
                      aria-label="Background color"
                    />
                    <span className="text-zinc-400 text-xs uppercase">{bgColor}</span>
                    <span className="text-zinc-500 text-[11px]">Used for transparent areas</span>
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            {stats && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-5"
              >
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <ArrowDownUp className="w-4 h-4 text-purple-400" /> Compression Results
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Original:</span>
                    <span className="text-zinc-200">{formatBytes(stats.original)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Compressed ({result?.formatLabel}):</span>
                    <span className="text-green-400 font-semibold">{formatBytes(stats.output)}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/5 flex justify-between">
                    <span className="text-zinc-400 text-sm">Size change:</span>
                    <span className={`font-bold text-sm ${sizeDiffPct > 0 ? "text-green-400" : "text-yellow-400"}`}>
                      {sizeDiffPct > 0
                        ? `-${sizeDiffPct}%`
                        : sizeDiffPct === 0
                          ? "0% (same size)"
                          : `+${Math.abs(sizeDiffPct)}%`}
                    </span>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: `${Math.max(4, 100 - savings)}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-purple-500 to-green-500 rounded-full"
                  />
                </div>
                {result?.fallbackNote && (
                  <p className="text-amber-400/90 text-xs mt-3">{result.fallbackNote}</p>
                )}
              </motion.div>
            )}

            {error && (
              <p className="text-red-400 text-xs px-1" role="alert">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <button
                onClick={compress}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow"
              >
                {processing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Compressing…</>
                ) : (
                  `Compress & Export ${currentFmt.label}`
                )}
              </button>
              <button
                onClick={reset}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all"
                aria-label="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview / Comparison */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center">
                  {file.type.split("/")[1]?.replace("jpeg", "jpg").toUpperCase() ?? "IMAGE"}
                  <ArrowRight className="inline w-4 h-4 mx-2 text-zinc-500" />
                  {result ? result.formatLabel : currentFmt.label}
                </h3>
                {result && !result.isPdf && (
                  <span className="text-zinc-500 text-xs">Drag slider to compare</span>
                )}
              </div>

              {result && !result.isPdf && result.previewUrl && originalUrl ? (
                <div
                  ref={comparisonRef}
                  className="relative rounded-xl overflow-hidden cursor-ew-resize select-none"
                  style={{ minHeight: 300 }}
                  onMouseMove={(e) => {
                    if (!comparisonRef.current) return;
                    const rect = comparisonRef.current.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    setSliderX(Math.max(5, Math.min(95, x)));
                  }}
                  role="img"
                  aria-label="Before and after comparison"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={result.previewUrl} alt="After compression" className="w-full object-contain" />

                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${sliderX}%` }}
                    aria-hidden="true"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={originalUrl}
                      alt="Before compression"
                      className="w-full object-contain"
                      style={{ minWidth: `${100 / (sliderX / 100)}%` }}
                    />
                  </div>

                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
                    style={{ left: `${sliderX}%` }}
                    aria-hidden="true"
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center">
                      <div className="flex gap-0.5">
                        <div className="w-0.5 h-4 bg-zinc-400 rounded" />
                        <div className="w-0.5 h-4 bg-zinc-400 rounded" />
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-2 left-2 badge badge-purple text-[10px]" aria-hidden="true">
                    Before
                  </div>
                  <div className="absolute top-2 right-2 bg-green-500/80 text-white rounded-full px-2 py-0.5 text-[10px] font-medium" aria-hidden="true">
                    After ({result.formatLabel})
                  </div>
                </div>
              ) : result?.isPdf ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-64 bg-black/30 rounded-xl text-center p-6"
                >
                  <div className="w-24 h-28 mb-4 bg-red-500/10 border-2 border-red-500/30 rounded-xl flex flex-col items-center justify-center gap-1">
                    <FileText className="w-10 h-10 text-red-400" />
                    <span className="text-red-400 font-bold text-xs tracking-widest">PDF</span>
                  </div>
                  <p className="text-white font-semibold">Compressed PDF Ready!</p>
                  <p className="text-zinc-400 text-sm mt-1">
                    {formatBytes(stats?.output ?? result.blob.size)}
                    {savings > 0 && <span className="text-green-400 ml-2">(-{savings}%)</span>}
                  </p>
                </motion.div>
              ) : (
                <div className="flex items-center justify-center h-64 bg-black/30 rounded-xl text-zinc-500">
                  {processing ? (
                    <div className="text-center">
                      <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-purple-400" />
                      <p>Compressing…</p>
                    </div>
                  ) : (
                    <p className="text-sm">Select quality & format, then click Compress & Export</p>
                  )}
                </div>
              )}

              {result && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={download}
                  className={`mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold transition-all ${
                    result.isPdf
                      ? "bg-red-600 hover:bg-red-500"
                      : "bg-green-600 hover:bg-green-500"
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Download Compressed {result.formatLabel} {savings > 0 && `(${savings}% smaller)`}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

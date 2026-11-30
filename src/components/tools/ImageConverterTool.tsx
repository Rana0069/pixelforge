"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RefreshCw, Loader2, ArrowRight, FileText } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/utils";
import {
  EXPORT_FORMATS,
  PDF_SIZES,
  getExportFormat,
  exportImageToFormat,
  type PdfSize,
  type ExportImageResult,
} from "@/lib/imageExport";

export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState("image/webp");
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExportImageResult | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [pdfSize, setPdfSize] = useState<PdfSize>("fit");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const revokeIfBlobUrl = useCallback((url: string | null | undefined) => {
    if (url?.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }, []);

  useEffect(() => {
    return () => revokeIfBlobUrl(result?.previewUrl);
  }, [result?.previewUrl, revokeIfBlobUrl]);

  const currentFmt = getExportFormat(targetFormat);
  const isPDF = targetFormat === "application/pdf";

  const handleFile = useCallback(
    (f: File) => {
      revokeIfBlobUrl(result?.previewUrl);
      setFile(f);
      setResult(null);
      setError(null);
      setOriginalSize(f.size);
    },
    [result?.previewUrl, revokeIfBlobUrl]
  );

  const convert = async () => {
    if (!file || !canvasRef.current) return;
    setProcessing(true);
    setError(null);

    try {
      const exported = await exportImageToFormat({
        file,
        canvas: canvasRef.current,
        targetFormat,
        quality,
        bgColor,
        pdfSize,
        lossyPngQuantize: false,
      });
      revokeIfBlobUrl(result?.previewUrl);
      setResult(exported);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed. Please try another image.");
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    if (!result) return;
    downloadBlob(result.blob, `pixelforge-converted.${result.ext}`);
  };

  const reset = () => {
    revokeIfBlobUrl(result?.previewUrl);
    setFile(null);
    setResult(null);
    setError(null);
    setOriginalSize(null);
  };

  const isLossySliderVisible =
    isPDF || ["image/jpeg", "image/webp", "image/avif"].includes(targetFormat);
  const outputSize = result?.blob.size ?? null;
  const savings = originalSize && outputSize ? Math.round((1 - outputSize / originalSize) * 100) : null;

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Format selector */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Select Output Format</h3>
              <div className="grid grid-cols-2 gap-2">
                {EXPORT_FORMATS.map((fmt) => (
                  <button
                    key={fmt.value}
                    onClick={() => setTargetFormat(fmt.value)}
                    className={`p-3 rounded-xl text-left transition-all border ${
                      targetFormat === fmt.value
                        ? fmt.value === "application/pdf"
                          ? "bg-red-600/20 border-red-500/50 text-white"
                          : "bg-purple-600/20 border-purple-500/50 text-white"
                        : "bg-white/3 border-white/6 text-zinc-400 hover:text-white hover:border-white/12"
                    }`}
                    aria-pressed={targetFormat === fmt.value}
                  >
                    <span className="font-bold text-sm flex items-center gap-1">
                      {fmt.value === "application/pdf" && (
                        <FileText className="w-3 h-3 text-red-400" />
                      )}
                      {fmt.label}
                    </span>
                    <span className="block text-[10px] opacity-60 mt-0.5">{fmt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* PDF page size options */}
            {isPDF && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-5"
              >
                <label className="text-white font-semibold text-sm block mb-3">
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
              </motion.div>
            )}

            {/* Quality slider */}
            {isLossySliderVisible && (
              <div className="glass-card rounded-2xl p-5">
                <div className="flex justify-between mb-2">
                  <label className="text-white font-semibold text-sm" htmlFor="conv-quality">
                    {isPDF ? "Image Quality in PDF" : "Quality"}
                  </label>
                  <span className="text-purple-400 font-bold">{quality}%</span>
                </div>
                <input
                  id="conv-quality"
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  aria-label="Quality"
                />
              </div>
            )}

            {/* Background color (for non-transparent targets) */}
            {(isPDF || !currentFmt.supportsTransparency) && (
              <div className="glass-card rounded-2xl p-4">
                <label className="text-white font-semibold text-sm block mb-2">
                  Background Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-white/10"
                    aria-label="Background color"
                  />
                  <span className="text-zinc-400 text-sm">{bgColor}</span>
                </div>
              </div>
            )}

            {/* Size stats */}
            {outputSize !== null && originalSize !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-4 space-y-2"
              >
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Original:</span>
                  <span className="text-zinc-200">{formatBytes(originalSize)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Output ({result?.formatLabel}):</span>
                  <span className={savings && savings > 0 ? "text-green-400 font-semibold" : "text-yellow-400"}>
                    {formatBytes(outputSize)}
                  </span>
                </div>
                {savings !== null && (
                  <div className="flex justify-between text-sm pt-1 border-t border-white/5">
                    <span className="text-zinc-400">Size change:</span>
                    <span className={savings > 0 ? "text-green-400 font-bold" : "text-yellow-400"}>
                      {savings > 0 ? `-${savings}%` : `+${Math.abs(savings)}%`}
                    </span>
                  </div>
                )}
                {result?.fallbackNote && (
                  <p className="text-amber-400/90 text-xs pt-1">{result.fallbackNote}</p>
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
                onClick={convert}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow"
              >
                {processing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Converting…</>
                ) : (
                  <><RefreshCw className="w-4 h-4" /> Convert</>
                )}
              </button>
              <button
                onClick={reset}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all"
                aria-label="Reset"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">
                {file.type.split("/")[1]?.replace("jpeg", "jpg").toUpperCase() ?? "IMAGE"}
                <ArrowRight className="inline w-4 h-4 mx-2 text-zinc-500" />
                {result ? result.formatLabel : currentFmt.label}
              </h3>
              <div
                className="bg-black/30 rounded-xl overflow-hidden min-h-64 flex items-center justify-center"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Crect width='10' height='10' fill='%23ffffff06'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ffffff06'/%3E%3C/svg%3E\")",
                }}
              >
                <AnimatePresence mode="wait">
                  {result && !result.isPdf && result.previewUrl ? (
                    <motion.img
                      key="out"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={result.previewUrl}
                      alt="Converted"
                      className="max-w-full max-h-72 object-contain"
                    />
                  ) : result?.isPdf ? (
                    <motion.div
                      key="pdf"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-10"
                    >
                      <div className="w-24 h-28 mx-auto mb-4 bg-red-500/10 border-2 border-red-500/30 rounded-xl flex flex-col items-center justify-center gap-1">
                        <FileText className="w-10 h-10 text-red-400" />
                        <span className="text-red-400 font-bold text-xs tracking-widest">PDF</span>
                      </div>
                      <p className="text-white font-semibold">PDF Ready!</p>
                      <p className="text-zinc-500 text-sm mt-1">{formatBytes(outputSize ?? 0)}</p>
                    </motion.div>
                  ) : processing ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center text-zinc-500"
                    >
                      <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-purple-400" />
                      <p>Converting…</p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center text-zinc-600 p-8"
                    >
                      <p className="text-sm">Select a format and click Convert</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {result && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={download}
                  className={`mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all text-white ${
                    result.isPdf ? "bg-red-600 hover:bg-red-500" : "bg-green-600 hover:bg-green-500"
                  }`}
                >
                  <Download className="w-4 h-4" />
                  Download {result.formatLabel}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

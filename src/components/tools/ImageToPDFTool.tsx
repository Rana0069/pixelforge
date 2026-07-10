"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, FileText, GripVertical, X } from "lucide-react";
import { formatBytes } from "@/lib/utils";

interface ImageItem {
  id: string;
  file: File;
  url: string;
  name: string;
  size: number;
}

const PAGE_SIZES = {
  A4: { w: 595.28, h: 841.89 },
  A3: { w: 841.89, h: 1190.55 },
  Letter: { w: 612, h: 792 },
  Legal: { w: 612, h: 1008 },
  "Fit to Image": { w: 0, h: 0 },
};

export function ImageToPDFTool() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<keyof typeof PAGE_SIZES>("A4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState(20);
  const [fit, setFit] = useState<"fit" | "fill" | "stretch">("fit");
  const [processing, setProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const fileCounter = useRef(0);

  const handleFile = useCallback((f: File) => {
    const id = `img-${++fileCounter.current}`;
    setImages((prev) => [...prev, { id, file: f, url: URL.createObjectURL(f), name: f.name, size: f.size }]);
    setOutputUrl(null);
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((i) => i.id !== id));
    setOutputUrl(null);
  };

  const moveImage = (fromIdx: number, toIdx: number) => {
    setImages((prev) => {
      const arr = [...prev];
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, item);
      return arr;
    });
  };

  const generate = async () => {
    if (images.length === 0) return;
    setProcessing(true);

    try {
      // Dynamically import jsPDF only when needed
      const { jsPDF } = await import("jspdf");

      const dim = PAGE_SIZES[pageSize];
      let pw = orientation === "landscape" ? Math.max(dim.w, dim.h) : Math.min(dim.w, dim.h);
      let ph = orientation === "landscape" ? Math.min(dim.w, dim.h) : Math.max(dim.w, dim.h);

      const pdf = new jsPDF({ orientation, unit: "pt", format: [pw, ph] });
      let isFirst = true;

      for (const imgItem of images) {
        const img = new Image();
        img.src = imgItem.url;
        await new Promise((r) => (img.onload = r));

        if (pageSize === "Fit to Image") {
          pw = img.naturalWidth;
          ph = img.naturalHeight;
          if (!isFirst) {
            pdf.addPage([pw, ph], img.naturalWidth > img.naturalHeight ? "landscape" : "portrait");
          } else {
            // Reinitialize with correct size
            // jsPDF can handle this via addPage after the first
          }
        } else if (!isFirst) {
          pdf.addPage();
        }
        isFirst = false;

        const availW = pw - margin * 2;
        const availH = ph - margin * 2;
        let sx: number, sy: number, sw: number, sh: number;

        if (fit === "stretch") {
          sx = margin; sy = margin; sw = availW; sh = availH;
        } else {
          const ratio = img.naturalWidth / img.naturalHeight;
          const containerRatio = availW / availH;
          if (fit === "fit") {
            if (ratio > containerRatio) { sw = availW; sh = sw / ratio; }
            else { sh = availH; sw = sh * ratio; }
          } else {
            if (ratio > containerRatio) { sh = availH; sw = sh * ratio; }
            else { sw = availW; sh = sw / ratio; }
          }
          sx = margin + (availW - sw) / 2;
          sy = margin + (availH - sh) / 2;
        }

        const ext = imgItem.file.type.includes("png") ? "PNG" : "JPEG";
        pdf.addImage(img, ext, sx, sy, sw, sh);
      }

      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
    } catch (e) {
      console.error("PDF generation failed:", e);
    }
    setProcessing(false);
  };

  const download = () => {
    if (!outputUrl) return;
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = "pixelforge-document.pdf";
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <ImageDropzone onFileAccepted={handleFile} multiple label="Drop images here — each becomes a PDF page" />

      {images.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Image list */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold">{images.length} Page{images.length !== 1 ? "s" : ""}</h3>
                <button onClick={() => { setImages([]); setOutputUrl(null); }}
                  className="text-zinc-500 hover:text-red-400 text-xs transition-colors">
                  Remove all
                </button>
              </div>
              <div className="space-y-2">
                {images.map((img, i) => (
                  <motion.div key={img.id} layout
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/5">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => i > 0 && moveImage(i, i - 1)}
                        disabled={i === 0}
                        className="text-zinc-600 hover:text-zinc-300 disabled:opacity-30 transition-colors text-[10px]" aria-label="Move up">▲</button>
                      <GripVertical className="w-3 h-3 text-zinc-600" />
                      <button onClick={() => i < images.length - 1 && moveImage(i, i + 1)}
                        disabled={i === images.length - 1}
                        className="text-zinc-600 hover:text-zinc-300 disabled:opacity-30 transition-colors text-[10px]" aria-label="Move down">▼</button>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.name} className="w-12 h-10 object-cover rounded-lg border border-white/10" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm truncate">{img.name}</p>
                      <p className="text-zinc-500 text-xs">Page {i + 1} · {formatBytes(img.size)}</p>
                    </div>
                    <button onClick={() => removeImage(img.id)}
                      className="p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all" aria-label={`Remove ${img.name}`}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">PDF Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-zinc-400 text-xs block mb-1">Page Size</label>
                  <select value={pageSize} onChange={(e) => setPageSize(e.target.value as keyof typeof PAGE_SIZES)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                    aria-label="Page size">
                    {Object.keys(PAGE_SIZES).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {pageSize !== "Fit to Image" && (
                  <div className="grid grid-cols-2 gap-2">
                    {(["portrait", "landscape"] as const).map((o) => (
                      <button key={o} onClick={() => setOrientation(o)}
                        className={`py-2 rounded-lg text-xs capitalize transition-all ${orientation === o ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                        aria-pressed={orientation === o}>
                        {o}
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <label className="text-zinc-400 text-xs block mb-1">Image Fit</label>
                  <select value={fit} onChange={(e) => setFit(e.target.value as typeof fit)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                    aria-label="Image fit mode">
                    <option value="fit">Fit (maintain aspect ratio)</option>
                    <option value="fill">Fill (crop to fill page)</option>
                    <option value="stretch">Stretch (fill exactly)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="text-zinc-400">Margin</label>
                    <span className="text-purple-400">{margin}pt</span>
                  </div>
                  <input type="range" min={0} max={80} value={margin}
                    onChange={(e) => setMargin(Number(e.target.value))} aria-label="Page margin" />
                </div>
              </div>
            </div>

            <button onClick={generate} disabled={processing || images.length === 0}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
              {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF…</> : <><FileText className="w-4 h-4" /> Generate PDF</>}
            </button>

            {outputUrl && (
              <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                onClick={download}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                <Download className="w-4 h-4" /> Download PDF ({images.length} page{images.length !== 1 ? "s" : ""})
              </motion.button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

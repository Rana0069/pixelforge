"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { Download, RotateCcw, Loader2, AlignCenter, AlignLeft } from "lucide-react";
import { downloadBlob, dataURLtoBlob } from "@/lib/utils";

const FONT_FAMILIES = ["Impact", "Arial Black", "Helvetica", "Comic Sans MS", "Georgia", "Verdana", "Courier New", "Times New Roman"];
const TEMPLATE_TEXTS = [
  { top: "ONE DOES NOT SIMPLY", bottom: "WALK INTO MORDOR" },
  { top: "DISTRACTED BOYFRIEND", bottom: "EVERY PROGRAMMER EVER" },
  { top: "THIS IS FINE", bottom: "" },
  { top: "", bottom: "BUT DID YOU DIE?" },
  { top: "CHANGE MY MIND", bottom: "" },
  { top: "SURPRISED PIKACHU FACE", bottom: "" },
];

export function MemeGeneratorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [fontSize, setFontSize] = useState(48);
  const [fontFamily, setFontFamily] = useState("Impact");
  const [textColor, setTextColor] = useState("#ffffff");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [textAlign, setTextAlign] = useState<CanvasTextAlign>("center");
  const [processing, setProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setOutputUrl(null);
    setImgUrl(URL.createObjectURL(f));
  }, []);

  const drawMeme = async (download = false) => {
    if (!file || !imgUrl) return;
    setProcessing(true);

    const img = new Image();
    img.src = imgUrl;
    await new Promise((r) => (img.onload = r));

    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);

    // Configure text
    const scaledFontSize = Math.round((fontSize / 500) * Math.max(canvas.width, canvas.height));
    ctx.font = `bold ${scaledFontSize}px ${fontFamily}, Arial`;
    ctx.fillStyle = textColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth * (scaledFontSize / 48);
    ctx.textAlign = textAlign;
    ctx.lineJoin = "round";

    const xPos = textAlign === "center" ? canvas.width / 2 : textAlign === "left" ? 20 : canvas.width - 20;
    const padding = scaledFontSize * 1.2;

    // Draw top text
    if (topText.trim()) {
      const lines = topText.toUpperCase().split("\n");
      lines.forEach((line, i) => {
        const y = padding + i * (scaledFontSize * 1.1);
        ctx.strokeText(line, xPos, y);
        ctx.fillText(line, xPos, y);
      });
    }

    // Draw bottom text
    if (bottomText.trim()) {
      const lines = bottomText.toUpperCase().split("\n").reverse();
      lines.forEach((line, i) => {
        const y = canvas.height - (padding * 0.4) - i * (scaledFontSize * 1.1);
        ctx.strokeText(line, xPos, y);
        ctx.fillText(line, xPos, y);
      });
    }

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setOutputUrl(dataUrl);
    if (download) downloadBlob(dataURLtoBlob(dataUrl), "pixelforge-meme.jpg");
    setProcessing(false);
  };

  const applyTemplate = (t: typeof TEMPLATE_TEXTS[0]) => {
    setTopText(t.top);
    setBottomText(t.bottom);
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {!file ? (
        <ImageDropzone onFileAccepted={handleFile} label="Upload an image to create your meme" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Templates */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-white font-semibold text-sm mb-3">Quick Templates</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {TEMPLATE_TEXTS.map((t, i) => (
                  <button key={i} onClick={() => applyTemplate(t)}
                    className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-purple-500/12 text-zinc-400 hover:text-white text-xs text-left transition-all border border-white/5 hover:border-purple-500/20 truncate">
                    {t.top || t.bottom}
                  </button>
                ))}
              </div>
            </div>

            {/* Text inputs */}
            <div className="glass-card rounded-2xl p-5">
              <div className="space-y-3">
                <div>
                  <label className="text-zinc-400 text-xs mb-1 block" htmlFor="top-text">Top Text</label>
                  <textarea id="top-text" value={topText} onChange={(e) => setTopText(e.target.value)} rows={2}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500/40 resize-none"
                    placeholder="TOP TEXT" aria-label="Top meme text" />
                </div>
                <div>
                  <label className="text-zinc-400 text-xs mb-1 block" htmlFor="bottom-text">Bottom Text</label>
                  <textarea id="bottom-text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} rows={2}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500/40 resize-none"
                    placeholder="BOTTOM TEXT" aria-label="Bottom meme text" />
                </div>
              </div>
            </div>

            {/* Text styling */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-3">Text Style</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-zinc-400 text-xs block mb-1">Font</label>
                  <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/8 rounded-lg text-white text-sm"
                    aria-label="Font family">
                    {FONT_FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="text-zinc-400">Font Size</label>
                    <span className="text-purple-400">{fontSize}pt</span>
                  </div>
                  <input type="range" min={20} max={120} value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))} aria-label="Font size" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 text-xs block mb-1">Text Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)}
                        className="w-9 h-9 rounded-lg cursor-pointer" aria-label="Text color" />
                      <span className="text-zinc-500 text-xs">{textColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-zinc-400 text-xs block mb-1">Outline</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)}
                        className="w-9 h-9 rounded-lg cursor-pointer" aria-label="Outline color" />
                      <span className="text-zinc-500 text-xs">{strokeColor}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <span className="text-zinc-400 text-xs mt-2">Align:</span>
                  {(["left", "center", "right"] as CanvasTextAlign[]).map((a) => (
                    <button key={a} onClick={() => setTextAlign(a)}
                      className={`p-2 rounded-lg transition-all ${textAlign === a ? "bg-purple-600 text-white" : "bg-white/5 text-zinc-400 hover:text-white"}`}
                      aria-pressed={textAlign === a} aria-label={`Align ${a}`}>
                      {a === "center" ? <AlignCenter className="w-3.5 h-3.5" /> : <AlignLeft className="w-3.5 h-3.5" style={{ transform: a === "right" ? "scaleX(-1)" : undefined }} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={() => drawMeme(false)} disabled={processing || (!topText && !bottomText)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-all btn-glow">
                {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating…</> : "Create Meme"}
              </button>
              <button onClick={() => { setFile(null); setImgUrl(null); setOutputUrl(null); }}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/8 text-zinc-400 hover:text-white transition-all" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-white font-semibold mb-4">Meme Preview</h3>
              <div className="bg-black rounded-xl overflow-hidden">
                <AnimatePresence mode="wait">
                  {outputUrl ? (
                    <motion.img key="meme" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      // eslint-disable-next-line @next/next/no-img-element
                      src={outputUrl} alt="Generated meme" className="w-full"
                    />
                  ) : imgUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imgUrl} alt="Source" className="w-full opacity-50" />
                  ) : null}
                </AnimatePresence>
              </div>
              {outputUrl && (
                <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  onClick={() => drawMeme(true)}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all">
                  <Download className="w-4 h-4" /> Download Meme
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

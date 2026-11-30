import { dataURLtoBlob } from "@/lib/utils";

export interface ExportFormatDef {
  value: string;
  ext: string;
  label: string;
  desc: string;
  supportsTransparency: boolean;
  supportsQuality: boolean;
}

export const EXPORT_FORMATS: ExportFormatDef[] = [
  { value: "image/jpeg", ext: "jpg", label: "JPG", desc: "Best compression, small size", supportsTransparency: false, supportsQuality: true },
  { value: "image/png", ext: "png", label: "PNG", desc: "Transparent, crisp graphics", supportsTransparency: true, supportsQuality: true },
  { value: "image/webp", ext: "webp", label: "WEBP", desc: "Modern, smaller + alpha", supportsTransparency: true, supportsQuality: true },
  { value: "image/avif", ext: "avif", label: "AVIF", desc: "Next-gen compression", supportsTransparency: true, supportsQuality: true },
  { value: "image/gif", ext: "gif", label: "GIF", desc: "Web graphics format", supportsTransparency: true, supportsQuality: false },
  { value: "image/bmp", ext: "bmp", label: "BMP", desc: "Uncompressed bitmap", supportsTransparency: false, supportsQuality: false },
  { value: "image/x-icon", ext: "ico", label: "ICO", desc: "Icon / favicon format", supportsTransparency: true, supportsQuality: false },
  { value: "image/tiff", ext: "tiff", label: "TIFF", desc: "High quality print", supportsTransparency: false, supportsQuality: false },
  { value: "application/pdf", ext: "pdf", label: "PDF", desc: "Document format", supportsTransparency: false, supportsQuality: true },
];

export const PDF_SIZES = [
  { label: "Fit to image", value: "fit" },
  { label: "A4 Portrait", value: "a4-p" },
  { label: "A4 Landscape", value: "a4-l" },
  { label: "Letter", value: "letter" },
] as const;

export type PdfSize = (typeof PDF_SIZES)[number]["value"];

export function getExportFormat(value: string): ExportFormatDef {
  return EXPORT_FORMATS.find((f) => f.value === value) ?? EXPORT_FORMATS[0];
}

export function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; revoke: () => void }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, revoke: () => URL.revokeObjectURL(objectUrl) });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to decode image"));
    };
    img.src = objectUrl;
  });
}

/**
 * Reduces PNG color precision in lossy mode so PNG output actually shrinks
 * when the user lowers the quality slider, while preserving the alpha channel.
 */
function quantizeCanvasForLossyPng(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  quality: number
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const step = Math.max(2, Math.round(((100 - quality) / 90) * 48));
  const halfStep = step >> 1;

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.round((data[i] + halfStep) / step) * step);
    data[i + 1] = Math.min(255, Math.round((data[i + 1] + halfStep) / step) * step);
    data[i + 2] = Math.min(255, Math.round((data[i + 2] + halfStep) / step) * step);
  }
  ctx.putImageData(imageData, 0, 0);
}

/** Encodes a canvas into a valid 24-bit uncompressed BMP Blob. */
function encodeBmpFromCanvas(canvas: HTMLCanvasElement): Blob {
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d")!;
  const { data } = ctx.getImageData(0, 0, width, height);

  const rowStride = Math.floor((width * 3 + 3) / 4) * 4;
  const pixelArraySize = rowStride * height;
  const fileSize = 54 + pixelArraySize;
  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // BITMAPFILEHEADER (14 bytes)
  view.setUint16(0, 0x424d, false); // "BM"
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // 24-bit BGR
  view.setUint32(34, pixelArraySize, true);

  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4;
    const dstRow = 54 + y * rowStride;
    for (let x = 0; x < width; x++) {
      const s = srcRow + x * 4;
      const d = dstRow + x * 3;
      bytes[d] = data[s + 2];     // B
      bytes[d + 1] = data[s + 1]; // G
      bytes[d + 2] = data[s];     // R
    }
  }

  return new Blob([buffer], { type: "image/bmp" });
}

/** Encodes a canvas into a PNG-wrapped ICO file (max 256x256 per ICO spec). */
async function encodeIcoFromCanvas(sourceCanvas: HTMLCanvasElement): Promise<{ blob: Blob; previewDataUrl: string }> {
  const maxDim = 256;
  const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height));
  const w = Math.max(1, Math.round(sourceCanvas.width * scale));
  const h = Math.max(1, Math.round(sourceCanvas.height * scale));

  const icoCanvas = document.createElement("canvas");
  icoCanvas.width = w;
  icoCanvas.height = h;
  const icoCtx = icoCanvas.getContext("2d")!;
  icoCtx.imageSmoothingEnabled = true;
  icoCtx.imageSmoothingQuality = "high";
  icoCtx.drawImage(sourceCanvas, 0, 0, w, h);

  const previewDataUrl = icoCanvas.toDataURL("image/png");
  const pngBlob = dataURLtoBlob(previewDataUrl);
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

  const headerSize = 6 + 16;
  const buffer = new ArrayBuffer(headerSize + pngBytes.length);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // ICONDIR (6 bytes)
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = 1 (ICO)
  view.setUint16(4, 1, true); // image count = 1

  // ICONDIRENTRY (16 bytes) — 0 represents 256px
  bytes[6] = w >= 256 ? 0 : w;
  bytes[7] = h >= 256 ? 0 : h;
  bytes[8] = 0; // palette count
  bytes[9] = 0; // reserved
  view.setUint16(10, 1, true); // color planes
  view.setUint16(12, 32, true); // bits per pixel
  view.setUint32(14, pngBytes.length, true);
  view.setUint32(18, headerSize, true);

  bytes.set(pngBytes, headerSize);
  return { blob: new Blob([buffer], { type: "image/x-icon" }), previewDataUrl };
}

export interface ExportImageOptions {
  file: File;
  canvas: HTMLCanvasElement;
  targetFormat: string;
  quality: number;
  bgColor?: string;
  pdfSize?: PdfSize;
  lossyPngQuantize?: boolean;
}

export interface ExportImageResult {
  blob: Blob;
  previewUrl: string | null;
  isPdf: boolean;
  ext: string;
  formatLabel: string;
  fallbackNote: string | null;
}

export async function exportImageToFormat({
  file,
  canvas,
  targetFormat,
  quality,
  bgColor = "#ffffff",
  pdfSize = "fit",
  lossyPngQuantize = false,
}: ExportImageOptions): Promise<ExportImageResult> {
  const fmt = getExportFormat(targetFormat);
  const isPdf = targetFormat === "application/pdf";
  const { img, revoke } = await loadImageFromFile(file);

  try {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!fmt.supportsTransparency || isPdf) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0);

    if (isPdf) {
      const { jsPDF } = await import("jspdf");
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      const dataUrl = canvas.toDataURL("image/jpeg", quality / 100);

      let pdf: InstanceType<typeof jsPDF>;
      if (pdfSize === "fit") {
        const ptW = imgW * 0.75;
        const ptH = imgH * 0.75;
        pdf = new jsPDF({
          orientation: imgW >= imgH ? "landscape" : "portrait",
          unit: "pt",
          format: [ptW, ptH],
        });
        pdf.addImage(dataUrl, "JPEG", 0, 0, ptW, ptH);
      } else {
        const isLandscape = pdfSize === "a4-l";
        const pageFormat = pdfSize === "letter" ? "letter" : "a4";
        pdf = new jsPDF({
          orientation: isLandscape ? "landscape" : "portrait",
          unit: "mm",
          format: pageFormat,
        });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const margin = 10;
        const maxW = pageW - margin * 2;
        const maxH = pageH - margin * 2;
        const ratio = Math.min(maxW / imgW, maxH / imgH);
        const drawW = imgW * ratio;
        const drawH = imgH * ratio;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;
        pdf.addImage(dataUrl, "JPEG", x, y, drawW, drawH);
      }

      return {
        blob: pdf.output("blob"),
        previewUrl: null,
        isPdf: true,
        ext: "pdf",
        formatLabel: "PDF",
        fallbackNote: null,
      };
    }

    if (targetFormat === "image/bmp") {
      const blob = encodeBmpFromCanvas(canvas);
      return {
        blob,
        previewUrl: URL.createObjectURL(blob),
        isPdf: false,
        ext: "bmp",
        formatLabel: "BMP",
        fallbackNote: null,
      };
    }

    if (targetFormat === "image/x-icon") {
      const { blob, previewDataUrl } = await encodeIcoFromCanvas(canvas);
      return {
        blob,
        previewUrl: previewDataUrl,
        isPdf: false,
        ext: "ico",
        formatLabel: "ICO",
        fallbackNote: null,
      };
    }

    if (targetFormat === "image/png" && lossyPngQuantize && quality < 100) {
      quantizeCanvasForLossyPng(ctx, canvas.width, canvas.height, quality);
    }

    const encodedQuality = fmt.supportsQuality && targetFormat !== "image/png" ? quality / 100 : 1.0;
    const dataUrl = canvas.toDataURL(targetFormat, encodedQuality);
    const blob = dataURLtoBlob(dataUrl);
    const actualMime = dataUrl.slice(5, dataUrl.indexOf(";"));
    const fallbackNote =
      actualMime !== targetFormat
        ? `This browser does not natively encode ${fmt.label}; exported using PNG encoding.`
        : null;

    return {
      blob,
      previewUrl: dataUrl,
      isPdf: false,
      ext: fmt.ext,
      formatLabel: fmt.label,
      fallbackNote,
    };
  } finally {
    revoke();
  }
}

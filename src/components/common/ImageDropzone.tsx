"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Image as ImageIcon, X, FileImage } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";
import { useSharedImage } from "@/context/SharedImageContext";

interface ImageDropzoneProps {
  onFileAccepted: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  className?: string;
  label?: string;
  sublabel?: string;
  multiple?: boolean;
  onMultipleFiles?: (files: File[]) => void;
}

export function ImageDropzone({
  onFileAccepted,
  accept = {
    "image/png": [".png"],
    "image/jpeg": [".jpg", ".jpeg"],
    "image/webp": [".webp"],
    "image/gif": [".gif"],
    "image/svg+xml": [".svg"],
    "image/avif": [".avif"],
    "image/bmp": [".bmp"],
    "image/tiff": [".tiff", ".tif"],
  },
  maxSize = 50 * 1024 * 1024, // 50 MB
  className,
  label = "Drop your image here",
  sublabel = "or click to browse files",
  multiple = false,
  onMultipleFiles,
}: ImageDropzoneProps) {
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ name: string; size: number; url: string } | null>(null);

  // ─── Shared image context: persist file across tool switches ───
  // useSharedImage is safe to call even outside a provider (returns defaults)
  const shared = useSharedImage();
  const didAutoLoad = useRef(false);

  // On mount, if a shared file exists, auto-load it into this tool
  useEffect(() => {
    if (shared.sharedFile && !didAutoLoad.current && !preview) {
      didAutoLoad.current = true;
      const file = shared.sharedFile;
      const url = URL.createObjectURL(file);
      setPreview({ name: file.name, size: file.size, url });
      onFileAccepted(file);
    }
  }, [shared.sharedFile, onFileAccepted, preview]);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setError(null);
      if (rejectedFiles.length > 0) {
        const msg = rejectedFiles[0].errors[0]?.message || "File not accepted";
        setError(msg);
        return;
      }
      if (acceptedFiles.length === 0) return;

      if (multiple && onMultipleFiles) {
        onMultipleFiles(acceptedFiles);
      } else {
        const file = acceptedFiles[0];
        const url = URL.createObjectURL(file);
        setPreview({ name: file.name, size: file.size, url });
        onFileAccepted(file);

        // Store in shared context so other tools can use it when switching
        if (shared.setSharedFile) {
          shared.setSharedFile(file);
        }
      }
    },
    [onFileAccepted, multiple, onMultipleFiles, shared]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple,
  });

  const clearPreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
    setError(null);
  };

  if (preview) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn("relative rounded-2xl overflow-hidden border border-purple-500/20 bg-purple-500/5", className)}
      >
        <div className="relative aspect-video flex items-center justify-center bg-black/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview.url}
            alt="Preview"
            className="max-h-full max-w-full object-contain"
          />
        </div>
        <div className="flex items-center justify-between px-4 py-3 bg-black/30 border-t border-white/5">
          <div className="flex items-center gap-2 min-w-0">
            <FileImage className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <span className="text-zinc-300 text-sm truncate">{preview.name}</span>
            <span className="text-zinc-600 text-xs flex-shrink-0">{formatBytes(preview.size)}</span>
          </div>
          <button
            onClick={clearPreview}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-all flex-shrink-0 ml-2"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "dropzone flex flex-col items-center justify-center gap-4 p-10 min-h-52 text-center rounded-2xl transition-all",
          isDragActive && "active border-purple-500 bg-purple-500/8"
        )}
        role="button"
        tabIndex={0}
        aria-label={`${label}. ${sublabel}`}
      >
        <input {...getInputProps()} aria-label="File input" />

        <motion.div
          animate={isDragActive ? { scale: 1.1, rotate: [0, -5, 5, 0] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
          className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-all",
            isDragActive
              ? "bg-purple-500/20 border border-purple-500/40"
              : "bg-white/5 border border-white/10"
          )}
        >
          <Upload
            className={cn(
              "w-7 h-7 transition-colors",
              isDragActive ? "text-purple-400" : "text-zinc-400"
            )}
          />
        </motion.div>

        <div>
          <p className={cn("font-semibold mb-1 transition-colors", isDragActive ? "text-purple-300" : "text-zinc-200")}>
            {isDragActive ? "Drop to upload!" : label}
          </p>
          <p className="text-zinc-500 text-sm">{sublabel}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {["PNG", "JPG", "WEBP", "GIF", "SVG", "AVIF"].map((fmt) => (
            <span key={fmt} className="badge badge-purple text-xs">{fmt}</span>
          ))}
        </div>

        <p className="text-zinc-600 text-xs">Max size: {formatBytes(maxSize)}</p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-red-400 text-sm text-center"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

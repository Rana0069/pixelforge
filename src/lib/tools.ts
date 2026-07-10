export const ALL_TOOLS = [
  // --- Image Editing Core ---
  { id: "image-resizer", name: "Image Resizer", description: "Resize images by pixels, percentage, inches, cm, or DPI with aspect ratio lock", icon: "Scaling", category: "editing", popular: true, color: "#8B5CF6" },
  { id: "image-compressor", name: "Image Compressor", description: "Compress images with lossy/lossless options and a real-time before/after preview", icon: "Archive", category: "optimization", popular: true, color: "#06B6D4" },
  { id: "image-cropper", name: "Image Cropper", description: "Crop images freely or to preset ratios: circle, square, Instagram, YouTube, passport", icon: "Crop", category: "editing", popular: true, color: "#EC4899" },
  { id: "image-converter", name: "Image Converter", description: "Convert between PNG, JPG, WEBP, GIF, SVG, AVIF, BMP, ICO, TIFF, and more", icon: "RefreshCw", category: "conversion", popular: true, color: "#10B981" },
  { id: "image-upscaler", name: "Image Upscaler", description: "AI-powered upscaling to 2x, 4x, or 8x resolution without losing quality", icon: "ZoomIn", category: "ai", popular: true, color: "#F59E0B" },
  { id: "background-remover", name: "Background Remover", description: "Remove image backgrounds instantly with AI — get transparent PNG output", icon: "Scissors", category: "ai", popular: true, color: "#8B5CF6" },
  { id: "photo-editor", name: "Photo Editor", description: "Adjust brightness, contrast, saturation, exposure, blur, sharpen, curves, and more", icon: "SlidersHorizontal", category: "editing", popular: true, color: "#EC4899" },
  { id: "image-filters", name: "Image Filters", description: "Apply vintage, mono, warm, cool, cyberpunk, neon, sepia, and film filters", icon: "Palette", category: "editing", popular: true, color: "#06B6D4" },
  { id: "image-rotate", name: "Rotate Image", description: "Rotate images 90°, 180°, 270°, or any custom angle", icon: "RotateCw", category: "editing", popular: false, color: "#10B981" },
  { id: "image-flip", name: "Flip Image", description: "Flip images horizontally or vertically", icon: "FlipHorizontal", category: "editing", popular: false, color: "#F59E0B" },
  { id: "image-mirror", name: "Mirror Image", description: "Create mirror effects on images", icon: "FlipVertical", category: "editing", popular: false, color: "#8B5CF6" },

  // --- Add Elements ---
  { id: "add-watermark", name: "Watermark", description: "Add text or image watermarks to protect your photos", icon: "Stamp", category: "elements", popular: false, color: "#EC4899" },
  { id: "add-text", name: "Add Text", description: "Add custom text overlays to images with full font and style control", icon: "Type", category: "elements", popular: false, color: "#06B6D4" },
  { id: "add-shapes", name: "Add Shapes", description: "Draw and add shapes, arrows, and annotations to images", icon: "Shapes", category: "elements", popular: false, color: "#10B981" },
  { id: "add-border", name: "Add Border", description: "Add custom borders and frames to your images", icon: "SquareDashed", category: "elements", popular: false, color: "#F59E0B" },

  // --- AI Tools ---
  { id: "ai-image-enhancer", name: "AI Enhancer", description: "Enhance image quality automatically using AI", icon: "Sparkles", category: "ai", popular: true, color: "#8B5CF6" },
  { id: "face-blur", name: "Face Blur", description: "Automatically detect and blur faces for privacy protection", icon: "UserX", category: "ai", popular: false, color: "#EC4899" },
  { id: "remove-noise", name: "Remove Noise", description: "AI-powered noise reduction to clean up grainy photos", icon: "Wand2", category: "ai", popular: false, color: "#06B6D4" },
  { id: "ocr-text-extraction", name: "OCR Text Extraction", description: "Extract text from images using optical character recognition", icon: "FileText", category: "ai", popular: false, color: "#10B981" },

  // --- Conversion ---
  { id: "image-to-pdf", name: "Image to PDF", description: "Convert one or multiple images to a PDF document", icon: "FileImage", category: "conversion", popular: true, color: "#F59E0B" },
  { id: "pdf-to-image", name: "PDF to Image", description: "Convert PDF pages to PNG or JPG images", icon: "FileScan", category: "conversion", popular: false, color: "#8B5CF6" },
  { id: "convert-to-webp", name: "Convert to WebP", description: "Convert any image to modern WebP format for faster websites", icon: "Globe", category: "conversion", popular: true, color: "#EC4899" },
  { id: "gif-creator", name: "GIF Creator", description: "Create animated GIFs from multiple images", icon: "Film", category: "conversion", popular: false, color: "#06B6D4" },
  { id: "gif-splitter", name: "GIF Splitter", description: "Split animated GIFs into individual frames", icon: "SplitSquareHorizontal", category: "conversion", popular: false, color: "#10B981" },
  { id: "favicon-generator", name: "Favicon Generator", description: "Generate favicon sets in all required sizes from any image", icon: "Star", category: "conversion", popular: false, color: "#F59E0B" },

  // --- Utilities ---
  { id: "image-metadata-viewer", name: "Metadata Viewer", description: "View EXIF data, GPS location, camera info, and other image metadata", icon: "Info", category: "utility", popular: false, color: "#8B5CF6" },
  { id: "exif-remover", name: "EXIF Remover", description: "Strip all metadata from images to protect your privacy", icon: "ShieldOff", category: "utility", popular: false, color: "#EC4899" },
  { id: "image-format-detector", name: "Format Detector", description: "Detect and display detailed image format and file information", icon: "Search", category: "utility", popular: false, color: "#06B6D4" },
  { id: "image-comparison", name: "Image Comparison", description: "Compare two images side-by-side with a draggable slider", icon: "Columns2", category: "utility", popular: false, color: "#10B981" },
  { id: "color-picker", name: "Color Picker", description: "Pick any color from an image and get HEX, RGB, and HSL values", icon: "Pipette", category: "utility", popular: false, color: "#F59E0B" },
  { id: "color-palette-generator", name: "Palette Generator", description: "Extract a beautiful color palette from any image", icon: "PaintBucket", category: "utility", popular: false, color: "#8B5CF6" },
  { id: "dpi-changer", name: "DPI Changer", description: "Change image DPI for print-ready documents", icon: "Printer", category: "utility", popular: false, color: "#EC4899" },
  { id: "pixel-size-editor", name: "Pixel Size Editor", description: "Edit and view exact pixel dimensions of your images", icon: "Ruler", category: "utility", popular: false, color: "#06B6D4" },
  { id: "resize-without-quality-loss", name: "Resize Without Quality Loss", description: "Smart resize with AI to preserve sharpness and detail", icon: "Maximize", category: "utility", popular: false, color: "#10B981" },
  { id: "image-sharpen", name: "Image Sharpen", description: "Sharpen blurry images with precision control", icon: "Focus", category: "utility", popular: false, color: "#F59E0B" },
  { id: "pixelate-tool", name: "Pixelate Tool", description: "Apply pixelation effect to entire images or selected regions", icon: "Grid3x3", category: "utility", popular: false, color: "#8B5CF6" },

  // --- QR Code ---
  { id: "qr-code-generator", name: "QR Code Generator", description: "Generate custom QR codes with colors, logos, and styles", icon: "QrCode", category: "qr", popular: false, color: "#EC4899" },
  { id: "qr-code-scanner", name: "QR Code Scanner", description: "Scan and decode QR codes from uploaded images", icon: "ScanLine", category: "qr", popular: false, color: "#06B6D4" },

  // --- Creative ---
  { id: "meme-generator", name: "Meme Generator", description: "Create memes with custom top and bottom text", icon: "MessageSquare", category: "creative", popular: false, color: "#10B981" },
  { id: "collage-maker", name: "Collage Maker", description: "Combine multiple photos into a beautiful collage", icon: "LayoutGrid", category: "creative", popular: false, color: "#F59E0B" },
  { id: "merge-images", name: "Merge Images", description: "Merge multiple images horizontally or vertically", icon: "Merge", category: "creative", popular: false, color: "#8B5CF6" },
  { id: "split-images", name: "Split Images", description: "Split an image into multiple equal parts", icon: "ScissorsSquareDashedBottom", category: "creative", popular: false, color: "#EC4899" },
  { id: "sticker-maker", name: "Sticker Maker", description: "Create stickers with transparent backgrounds and borders", icon: "Smile", category: "creative", popular: false, color: "#06B6D4" },
  { id: "frame-generator", name: "Frame Generator", description: "Add decorative frames and borders to your photos", icon: "Frame", category: "creative", popular: false, color: "#10B981" },

  // --- Social Media ---
  { id: "passport-photo-maker", name: "Passport Photo", description: "Create passport and ID card photos in standard sizes", icon: "IdCard", category: "social", popular: false, color: "#F59E0B" },
  { id: "thumbnail-generator", name: "Thumbnail Generator", description: "Create eye-catching YouTube and video thumbnails", icon: "PlayCircle", category: "social", popular: false, color: "#8B5CF6" },
  { id: "banner-creator", name: "Banner Creator", description: "Design banners for websites, social media, and more", icon: "ImageIcon", category: "social", popular: false, color: "#EC4899" },
  { id: "social-media-resize", name: "Social Media Resize", description: "Resize images for Instagram, Facebook, Twitter, LinkedIn, and more", icon: "Share2", category: "social", popular: true, color: "#06B6D4" },
  { id: "screenshot-editor", name: "Screenshot Editor", description: "Edit and annotate screenshots with arrows, text, and highlights", icon: "Monitor", category: "social", popular: false, color: "#10B981" },

  // --- Batch ---
  { id: "batch-processing", name: "Batch Processing", description: "Apply operations to multiple images at once", icon: "Layers", category: "batch", popular: true, color: "#F59E0B" },
] as const;

export type Tool = (typeof ALL_TOOLS)[number];
export type ToolCategory = Tool["category"];

export const TOOL_CATEGORIES = [
  { id: "all", name: "All Tools", icon: "Grid3x3" },
  { id: "editing", name: "Editing", icon: "Edit3" },
  { id: "optimization", name: "Optimization", icon: "Zap" },
  { id: "conversion", name: "Conversion", icon: "RefreshCw" },
  { id: "ai", name: "AI Tools", icon: "Sparkles" },
  { id: "elements", name: "Add Elements", icon: "Plus" },
  { id: "utility", name: "Utilities", icon: "Wrench" },
  { id: "creative", name: "Creative", icon: "Palette" },
  { id: "social", name: "Social Media", icon: "Share2" },
  { id: "qr", name: "QR Code", icon: "QrCode" },
  { id: "batch", name: "Batch", icon: "Layers" },
] as const;

export const POPULAR_TOOLS = ALL_TOOLS.filter((t) => t.popular);

export const ACCEPTED_IMAGE_TYPES = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/svg+xml": [".svg"],
  "image/avif": [".avif"],
  "image/bmp": [".bmp"],
  "image/tiff": [".tiff", ".tif"],
  "image/x-icon": [".ico"],
};

<p align="center">
  <img src="public/icons/icon-192x192.png" width="80" alt="PixelForge logo" />
</p>

<h1 align="center">PixelForge</h1>

<p align="center">
  <strong>Free Online Image Editor & Converter — 50+ Tools, Zero Uploads, 100% Private</strong>
</p>

<p align="center">
  <a href="https://pixelforge-5qv2la32q-rana69.vercel.app"><img alt="Live Demo" src="https://img.shields.io/badge/demo-live-brightgreen?style=flat-square" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-purple?style=flat-square" />
</p>

---

## ✨ What is PixelForge?

PixelForge is a **free, privacy-first image editor** that runs entirely in your browser. No server uploads, no registration, no subscriptions — just powerful tools that work instantly.

**Live site →** [pixelforge-5qv2la32q-rana69.vercel.app](https://pixelforge-5qv2la32q-rana69.vercel.app)

---

## 🚀 Key Features

- **50+ Image Tools** — Resize, compress, crop, convert, rotate, flip, merge, split, and more
- **AI Background Remover** — Powered by server-side AI (remove.bg) with browser-based fallback
- **Quick Tools Hub** — Use 8 essential tools directly on the homepage without page navigation
- **Shared Image Context** — Upload once, switch tools freely — your image persists
- **100% Private** — All processing happens in your browser (Canvas API + WebAssembly)
- **PWA Support** — Install on any device, works offline
- **SEO Optimized** — Schema markup, meta tags, sitemap, and structured data on every page
- **Dark Neon Theme** — Premium glassmorphism UI with smooth animations

---

## 🛠️ Full Tool List

| Category | Tools |
|---|---|
| **Core Editing** | Resize, Crop, Rotate, Flip, Mirror, Sharpen, Remove Noise |
| **Compression** | Image Compressor, Resize Without Quality Loss |
| **Conversion** | Image Converter, Convert to WebP, Image to PDF, PDF to Image |
| **AI Tools** | Background Remover (GPU-accelerated), AI Image Enhancer, Image Upscaler |
| **Creative** | Photo Editor, Image Filters, Add Text, Add Shapes, Add Border, Add Watermark, Frame Generator |
| **Social Media** | Social Media Resize, Thumbnail Generator, Banner Creator, Meme Generator, Passport Photo Maker |
| **Color** | Color Picker, Color Palette Generator |
| **Utilities** | EXIF Remover, Image Metadata Viewer, Image Format Detector, DPI Changer, Pixel Size Editor |
| **Advanced** | Collage Maker, Merge Images, Split Images, Batch Processing, Image Comparison |
| **GIF** | GIF Creator, GIF Splitter |
| **QR Code** | QR Code Generator, QR Code Scanner |
| **Other** | Favicon Generator, Sticker Maker, Screenshot Editor, OCR Text Extraction, Face Blur, Pixelate Tool |

---

## 🏗️ Tech Stack

| Technology | Purpose |
|---|---|
| [Next.js 16](https://nextjs.org) | App framework (App Router, Turbopack) |
| [TypeScript](https://typescriptlang.org) | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [Framer Motion](https://framer.com/motion) | Animations |
| [Radix UI](https://radix-ui.com) | Accessible UI primitives |
| [@imgly/background-removal](https://github.com/nicepkg/background-removal-js) | Browser-based AI background removal |
| [remove.bg API](https://www.remove.bg/api) | Server-side AI background removal (optional) |
| [Vercel](https://vercel.com) | Hosting & deployment |

---

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Install & Run

```bash
# Clone the repo
git clone https://github.com/Rana0069/pixelforge.git
cd pixelforge

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use PixelForge locally.

### Environment Variables (Optional)

Create a `.env.local` file for the AI background remover API:

```env
# Get a free API key from https://www.remove.bg/api (50 images/month free)
REMOVE_BG_API_KEY=your_api_key_here
```

Without this key, background removal falls back to the browser-based AI (slower but unlimited and private).

---

## 🌐 Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Rana0069/pixelforge)

1. Click the button above or connect your GitHub repo to Vercel
2. Optionally add `REMOVE_BG_API_KEY` in Project Settings → Environment Variables
3. Deploy — that's it!

### Build for Production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
pixelforge/
├── src/
│   ├── app/                    # Next.js App Router pages (50+ tool pages)
│   │   ├── api/remove-bg/      # Server-side BG removal API route
│   │   ├── background-remover/ # AI background remover page
│   │   ├── image-resizer/      # Image resizer page
│   │   └── ...                 # All other tool pages
│   ├── components/
│   │   ├── common/             # Shared components (ImageDropzone, etc.)
│   │   ├── home/               # Homepage sections (HeroSection, QuickToolsHub)
│   │   ├── layout/             # Navbar, Footer, Breadcrumb
│   │   └── tools/              # Individual tool components
│   ├── context/                # React contexts (SharedImageContext)
│   └── lib/                    # Utilities, metadata, schema helpers
├── public/                     # Static assets & icons
├── vercel.json                 # Vercel config with COOP/COEP headers
└── next.config.ts              # Next.js configuration
```

---

## 🔒 Privacy

PixelForge processes all images **locally in your browser** using the Canvas API and WebAssembly. Your images are never uploaded to any server.

The only exception is the optional server-side AI background remover (powered by remove.bg API), which requires sending the image to their servers for processing. This is clearly labeled in the UI, and the browser-based fallback is always available.

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Rana** — [@Rana0069](https://github.com/Rana0069)

---

<p align="center">
  Made with ❤️ and lots of ☕
</p>

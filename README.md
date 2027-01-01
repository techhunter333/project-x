# Project X

100% browser-local, zero-upload, offline-capable PWA utility suite with **552 tools** across **12 categories** and **28 languages** (including automatic RTL support).

## Highlights
- **Zero Uploads:** Every PDF, image, video, audio, crypto, and data tool executes strictly inside browser memory (`pdf-lib`, `@cantoo/pdf-lib`, `pdfjs-dist`, Canvas, Web Crypto, Web Audio, IndexedDB).
- **28 Languages:** Full UI, category, and tool localization with automatic RTL for Arabic, Persian, and Urdu.
- **Offline PWA:** Built-in Workbox Service Worker caches the app and locale packs locally.
- **Responsive Dark & Light Themes:** Collapsible sidebar, `Ctrl+K` command palette, mobile drawer, and print-ready A4 invoice preview.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```

## Deploy on Cloudflare Pages
- **Framework preset:** `Vite`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variable:** `NODE_VERSION = 20`

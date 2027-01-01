import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Project X — Local-First Utility Suite',
        short_name: 'Project X',
        description: '100% browser-local PDF, image, developer, text, design, file, business, and media tools. Zero uploads. Works offline.',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/locales\/.*\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'projectx-locales-v1',
              expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          }
        ]
      }
    })
  ],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'lucide-react'],
          'engine-pdf': ['pdf-lib'],
          'engine-zip': ['jszip'],
          'engine-markdown': ['marked', 'dompurify', 'katex'],
          'engine-data': ['js-yaml', 'papaparse', 'diff']
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist']
  }
});

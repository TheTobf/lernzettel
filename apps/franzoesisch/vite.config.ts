/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// Unterpfad, unter dem die App ausgeliefert wird, z. B. BASE_PATH=/lernzettel/franzoesisch/
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  // App-Stand, in den Einstellungen sichtbar – so sieht man, ob das Handy schon die neue Version hat.
  define: { __APP_STAND__: JSON.stringify(new Date().toISOString()) },
  server: { watch: { ignored: ['**/scripts/raw/**', '**/scripts/work/**'] } },
  optimizeDeps: { entries: ['index.html'] },
  build: { chunkSizeWarningLimit: 800 },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: base,
        start_url: base,
        scope: base,
        name: 'Mot à Mot – Französisch lernen',
        short_name: 'Mot à Mot',
        description: 'Französisch lernen: Karteikarten, Quiz, Sätze und Verben – jeden Tag ein paar Minuten, auch offline.',
        lang: 'de',
        categories: ['education'],
        theme_color: '#eef3fc',
        background_color: '#eef3fc',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        // Eigener Cache-Name: Auf derselben Adresse liegen andere Apps mit eigenem Service Worker.
        cacheId: 'mot-a-mot',
        // App und alle Lerndaten sofort offline verfügbar.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'data/*.json'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  test: {
    environment: 'node',
    setupFiles: ['fake-indexeddb/auto'],
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})

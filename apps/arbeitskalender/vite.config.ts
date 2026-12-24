/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vite'

// Die App liegt später in einem Unterordner, z. B. BASE_PATH=/lernzettel/arbeitskalender/
const roh = process.env.BASE_PATH || '/'
const base = `/${roh}/`.replace(/\/{2,}/g, '/')

/** Sperrt im fertigen Bau jede Verbindung nach außen: Die Seite darf nur eigene Dateien laden. */
function nurEigeneDateien(): Plugin {
  return {
    name: 'nur-eigene-dateien',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const pruefsummen = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1] ?? '').digest('base64')}'`)
        const regel = [
          "default-src 'none'", `script-src 'self' ${pruefsummen.join(' ')}`, "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' blob: data:",
          "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'",
        ].join('; ')
        return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${regel}" />`)
      },
    },
  }
}

export default defineConfig({
  base,
  define: { __STAND__: JSON.stringify(new Date().toISOString()) },
  build: { target: ['es2022', 'safari15.4', 'chrome100', 'firefox100'], cssTarget: ['safari15.4', 'chrome100', 'firefox100'] },
  plugins: [
    react(),
    nurEigeneDateien(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectRegister: false,
      includeManifestIcons: false, // stehen schon in globPatterns
      manifest: {
        id: base,
        start_url: base,
        scope: base,
        name: 'Arbeitskalender',
        short_name: 'Arbeit',
        description: 'Schichten eintragen, Stunden sehen, Plan teilen. Ohne Konto, alles bleibt auf dem Gerät.',
        lang: 'de',
        dir: 'ltr',
        display: 'standalone',
        theme_color: '#b9dbe6',
        background_color: '#b9dbe6',
        categories: ['productivity'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
  server: { port: 5190, strictPort: true },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})

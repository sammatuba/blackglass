import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages uses /blackglass/; Cloudflare Pages and Workers host at /.
// CF_PAGES and WORKERS_CI are supplied by Cloudflare's respective build systems.
declare const process: { env: { CF_PAGES?: string; WORKERS_CI?: string } }
const BASE = process.env.CF_PAGES || process.env.WORKERS_CI ? '/' : '/blackglass/'

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    tailwindcss(),
    // Ship the legacy vanilla apps verbatim — the hub embeds them same-origin.
    // Artifact media is excluded: it lives once in public/artifacts/ and the
    // legacy iframe reads it via window.ARTIFACT_BASE (dedupe, 2026-10-04).
    viteStaticCopy({
      targets: [
        { src: ['play/**/*', '!play/blackglass-phones/assets/*.{png,webm,mp4}', '!play/blackglass-phones/voice/**'], dest: 'legacy' },
      ],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['legacy/**/*', 'paper-*.webp', 'paper-fiber.svg', 'cut-*.svg', 'voicenotes/*.mp3', 'artifacts/*.webp', 'artifacts/blazer.webm'],
      manifest: {
        name: 'Blackglass',
        short_name: 'Blackglass',
        description:
          'A family in Manila, a voice you know, and everyone who needs you after.',
        lang: 'en',
        theme_color: '#fff6e5',
        background_color: '#fff6e5',
        display: 'standalone',
        start_url: BASE,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        importScripts: ['media-ranges.js'],
        // Preserve the default shell patterns and the episode’s display and UI fonts.
        globPatterns: ['**/*.{js,wasm,css,html}', 'assets/*-latin-wght-normal-*.woff2', 'assets/fraunces-latin-wght-italic-*.woff2'],
        // The saved file's own name. With BASE here, every page but the first failed offline.
        navigateFallback: 'index.html',
        // iframe navigations into legacy apps must load their own HTML
        navigateFallbackDenylist: [/^\/(?:blackglass\/)?legacy\//],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // The older phones' clip is several MB, so the browser keeps it on first
        // play instead. What /look needs is in includeAssets.
        globIgnores: ['**/*.webm', '**/*.mp4', '**/artifacts/*.png', 'media-ranges.js'],
      },
    }),
  ],
})

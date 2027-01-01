import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import { VitePWA } from 'vite-plugin-pwa'
import { atHome } from './css-at-home.ts'

// GitHub Pages uses /blackglass/; Cloudflare Pages and Workers host at /.
// CF_PAGES and WORKERS_CI are supplied by Cloudflare's respective build systems.
declare const process: { env: { CF_PAGES?: string; WORKERS_CI?: string } }
const BASE = process.env.CF_PAGES || process.env.WORKERS_CI ? '/' : '/blackglass/'

export default defineConfig({
  base: BASE,
  css: { postcss: { plugins: [atHome] } },
  plugins: [
    react(),
    tailwindcss(),
    // Ship the legacy vanilla apps verbatim — the hub embeds them same-origin.
    // Artifact media is excluded: it lives once in public/artifacts/ and the
    // legacy iframe reads it via window.ARTIFACT_BASE (dedupe, 2026-10-04).
    viteStaticCopy({
      targets: [
        // Copy playable files only. Keep prompts, recording notes and the
        // editable artifact manifest out of both dist and the offline cache.
        { src: 'play/**/*.{html,js,css,woff2}', dest: 'legacy' },
        { src: 'play/shared/Inter-LICENSE.txt', dest: '.', rename: { stripBase: true } },
        ...([['@fontsource-variable/archivo', 'Archivo'], ['@fontsource/covered-by-your-grace', 'Covered-By-Your-Grace'], ['@fontsource/patrick-hand', 'Patrick-Hand'], ['@fontsource/reenie-beanie', 'Reenie-Beanie']]
          .map(([from, name]) => ({ src: `node_modules/${from}/LICENSE`, dest: '.', rename: { stripBase: true as const, name: `${name}-LICENSE.txt` } }))),
        { src: 'LICENSE', dest: '.', rename: 'LICENSE.txt' },
      ],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['legacy/**/*', 'voicenotes/*.mp3', 'sound/**/*.mp3', 'artifacts/*.webp', 'artifacts/blazer.webm'],
      manifest: {
        name: 'Blackglass',
        short_name: 'Blackglass',
        description:
          'One tower in Manila at night. Short stories about being fooled, behind the windows that are still lit.',
        lang: 'en',
        theme_color: '#05080a',
        background_color: '#05080a',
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
        // Preserve the default shell patterns, and the drawings, the building's lettering and the
        // handwriting. The peso sign is in latin-ext.
        globPatterns: ['**/*.{js,wasm,css,html}', '*.txt', 'legacy/play/shared/*.woff2', 'assets/*.svg', 'assets/archivo-{latin,latin-ext}-wdth-normal-*.woff2', 'assets/{reenie-beanie,covered-by-your-grace,patrick-hand}-latin-400-normal-*.woff2'],
        // The saved file's own name. With BASE here, every page but the first failed offline.
        navigateFallback: 'index.html',
        // iframe navigations into legacy apps must load their own HTML
        navigateFallbackDenylist: [/^\/(?:blackglass\/)?legacy\/play\//, /\.txt(?:\?|$)/],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // The older phones' clip is several MB, so the browser keeps it on first
        // play instead. What /look needs is in includeAssets.
        globIgnores: ['**/*.webm', '**/*.mp4', '**/artifacts/*.png', 'media-ranges.js'],
      },
    }),
  ],
})

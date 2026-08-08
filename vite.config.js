import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      // Off by default — a dev-mode service worker caching the app shell has caused
      // stale/broken local builds before. Flip to true only when you specifically
      // need to test install/offline behavior in dev, then flip back.
      devOptions: {
        enabled: false,
        type: 'module'
      },
      manifest: {
        name: 'Forkit — Let Fate Pick Your Lunch',
        short_name: 'Forkit',
        description: 'Decisive food-picking for the chronically indecisive.',
        theme_color: '#FFF8EC',
        background_color: '#FFF8EC',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}']
      }
    })
  ]
})

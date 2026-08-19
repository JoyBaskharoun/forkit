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
        ],
        // Long-press the installed icon for quick actions — the closest thing
        // pure web tech offers to a home-screen widget. Android/desktop Chrome
        // only; unsupported platforms (iOS Safari) just ignore this member.
        shortcuts: [
          {
            name: 'Surprise me',
            short_name: 'Surprise',
            description: 'Skip the questions, roll immediately',
            url: '/?action=surprise',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
          },
          {
            name: 'Ask me 3 things',
            short_name: 'Ask me',
            description: 'Jump straight to the picker',
            url: '/?action=pick',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff,woff2}']
      }
    })
  ]
})

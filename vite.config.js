import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/plane.svg',
        'icons/apple-touch-icon-180x180.png',
        'icons/safari-pinned-tab.svg'
      ],
      manifest: {
        name: 'Hangar77',
        short_name: 'Hangar77',
        description: 'Cálculo de peso y balance para avionetas',
        start_url: '/',
        display: 'standalone',
        background_color: '#1C1C1C',
        theme_color: '#1C1C1C',
        icons: [
          { src: 'icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      }
    })
  ]
})

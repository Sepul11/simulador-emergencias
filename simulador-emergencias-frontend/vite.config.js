import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Simulador Educativo de Emergencias — Fundación Crece y Aprende en Valores',
        short_name: 'Simulador Educativo',
        description: 'Herramienta de apoyo para docentes y personal educativo adulto de la Fundación Crece y Aprende en Valores, en Cali, Colombia.',
        lang: 'es',
        theme_color: '#572477',
        background_color: '#f7f5f9',
        display: 'standalone',
        start_url: '/dashboard',
        icons: [
          { src: 'images/logofca.png', sizes: '775x768', type: 'image/png', purpose: 'any' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'] },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
})

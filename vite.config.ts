import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    open: true,
    // The client calls /api/... on its own origin; Vite forwards it to Express.
    // Same-origin in dev means no CORS and no hardcoded localhost URLs.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})

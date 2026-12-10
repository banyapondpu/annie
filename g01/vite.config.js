import { defineConfig } from 'vite'
import { prettyPleasePwa } from './pwa-plugin.js'

export default defineConfig({
  base: './',
  plugins: [prettyPleasePwa()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2000,
  },
})

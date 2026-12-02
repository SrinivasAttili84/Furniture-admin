import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// GitHub Pages serves this repo at https://<user>.github.io/Furniture-admin/, so built asset URLs
// need that prefix. The value must match the repository name exactly (case-sensitive).
export default defineConfig({
  plugins: [react()],
  base: '/Furniture-admin/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
})

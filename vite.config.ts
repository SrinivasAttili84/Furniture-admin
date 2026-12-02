import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// Sass partials live in src/styles; loadPaths lets '@use' resolve them without the '@' alias.
const stylesDir = fileURLToPath(new URL('./src/styles', import.meta.url))

// GitHub Pages serves this repo at https://<user>.github.io/Furniture-admin/, so built asset URLs
// need that prefix. The value must match the repository name exactly (case-sensitive).
export default defineConfig({
  plugins: [react()],
  base: '/Furniture-admin/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Tokens and mixins are available in every stylesheet without an explicit import.
        additionalData: "@use 'tokens' as *;\n@use 'mixins' as *;\n",
        loadPaths: [stylesDir],
      },
    },
  },
  server: { port: 5173 },
})

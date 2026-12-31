import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  // Enable JSON imports
  assetsInclude: ['**/*.json'],
  // Optimize build for better tree shaking
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'monster-data': ['src/data/monsters.js']
        }
      }
    }
  }
})

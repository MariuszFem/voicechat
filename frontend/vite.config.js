import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['sockjs-client'],
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      '/ws': { target: 'http://localhost:8080', ws: true }
    }
  },
  build: {
    outDir: '../backend/VoiceChatBackend/src/main/resources/static',
    emptyOutDir: true,
    commonjsOptions: {
      include: [/sockjs-client/, /node_modules/],
    },
  }
})

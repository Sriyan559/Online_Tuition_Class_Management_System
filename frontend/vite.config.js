import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'window',
  },
  base: '/',  // Ensure assets load correctly when served from backend at root
  server: {
    port: 5173,
    open: '/',  // Open home page (/) first when running npm run dev
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
})

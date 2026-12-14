// Load Vite's React support and configuration helper.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Forward browser API requests to the NestJS server.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})

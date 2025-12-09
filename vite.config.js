import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: {
    host: true,
    port: 4173,
    allowedHosts: [
      'project3-react.onrender.com', // TÄMÄ RIVI KORJAA ONGELMAN
      'render.com' // Varmuuden vuoksi
    ]
  }
})
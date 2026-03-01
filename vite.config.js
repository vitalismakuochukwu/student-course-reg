import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [  tailwindcss(),react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://backend-course-reg.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
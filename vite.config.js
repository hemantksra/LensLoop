import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vercel serves the files in public/ as static assets after the Vite build.
// New accounts, posts, and comments are saved in each browser's localStorage.
export default defineConfig({
  plugins: [react()],
})

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: the build runs from any folder or static host.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })

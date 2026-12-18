import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site at /kookit/; dev stays at /.
export default defineConfig(({ command }) => ({ base: command === 'build' ? '/kookit/' : '/', plugins: [react()] }))

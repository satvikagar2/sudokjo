import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base must match the GitHub repo name for GitHub Pages (yourname.github.io/sudokjo/)
export default defineConfig({
  base: '/sudokjo/',
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base must match the GitHub repo name for GitHub Pages (yourname.github.io/sudokjo/)
// Tests: project "unit" (npm test, fast) and "slow" (npm run test:slow, *.slow.test.ts).
export default defineConfig({
  base: '/sudokjo/',
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.test.ts'], exclude: ['src/**/*.slow.test.ts'] },
      },
      { extends: true, test: { name: 'slow', include: ['src/**/*.slow.test.ts'] } },
    ],
  },
})

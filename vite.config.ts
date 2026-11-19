import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Tailwind styles the résumé only; the portfolio uses plain CSS (src/site/styles).
  plugins: [react(), tailwindcss()],
  base: '/',
  build: {
    // Two pages: the portfolio, and the plain résumé at /resume/.
    rolldownOptions: {
      input: { main: 'index.html', resume: 'resume/index.html' },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Frame-by-frame ScrollCraft wiring (ticker, solvers) cannot run meaningfully in jsdom; it is
      // covered by e2e/smoke.spec.ts. Its pure logic (environment, anchors, words) is unit tested.
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/resume/main.tsx',
        'src/motion/engine.ts',
        'src/motion/ticking.ts',
        'src/motion/useMagnetic.ts',
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});

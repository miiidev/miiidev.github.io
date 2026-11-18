import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  build: {
    // Two pages: the portfolio, and the plain résumé at /resume/.
    rolldownOptions: {
      input: { main: 'index.html', resume: 'resume/index.html' },
    },
    // The 3D still life is one lazy chunk (~250 kB gzip) loaded only on capable desktops; the
    // initial bundle stays well under budget (checked in the e2e and build output).
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // WebGL scene code cannot run in jsdom; it is covered by e2e/still-life.spec.ts instead.
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/resume/main.tsx',
        'src/press/motionFeatures.ts',
        'src/three/StillLife.tsx',
        'src/three/Stick.tsx',
        'src/three/glyphs.ts',
        'src/three/labels.ts',
        'src/three/CasePhysics.tsx',
        'src/three/TypeCase3D.tsx',
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});

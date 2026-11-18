import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results', '.impeccable']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // The app runs under <LazyMotion strict>, which throws if a full `motion` component renders.
      'no-restricted-imports': ['error', {
        paths: ['framer-motion', 'motion/react'].map((name) => ({
          name,
          importNames: ['motion'],
          message: 'Use `m` instead: the app runs under <LazyMotion strict>.',
        })),
      }],
    },
  },
]);

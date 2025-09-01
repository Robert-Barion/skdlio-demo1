import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
  plugins: [sveltekit()],
  test: {
    include: [
      'src/**/*.{test,spec}.{js,ts}',     // Co-located tests
      'src/test/**/*.{test,spec}.{js,ts}', // Centralized tests
      'src/**/__tests__/**/*.{test,spec}.{js,ts}' // Test directories
    ],
    exclude: [
      'node_modules',
      '.svelte-kit',
      'dist',
      'build',
      'docs',
      '.cursor/*',
      '**/*.svelte5.test.{js,ts}' // Exclude Svelte 5 specific tests for now
    ],
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'src/test/**/*',
        'tests/**/*',
        '**/*.d.ts',
        '**/*.config.{js,ts}',
        '**/coverage/**',
        '**/*.svelte5.test.{js,ts}' // Exclude Svelte 5 tests from coverage
      ],
      thresholds: {
        global: {
          branches: 70,
          functions: 70,
          lines: 70,
          statements: 70
        }
      }
    },
    testTimeout: 10000,
    hookTimeout: 10000
  }
});

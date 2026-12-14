import { defineConfig } from 'vitest/config';

// Kept separate from vite.config.ts, which runs the multi-bundle Apps Script build.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});

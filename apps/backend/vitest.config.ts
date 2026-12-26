import { resolve } from 'node:path';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Unit tests: no database, no network. Prisma and AI providers are faked.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  resolve: {
    alias: { '@reciptor/shared': resolve(__dirname, '../shared/src/index.ts') },
  },
  test: {
    include: ['test/unit/**/*.spec.ts'],
    environment: 'node',
  },
});

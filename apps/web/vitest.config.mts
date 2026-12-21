import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
    include: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    exclude: ['node_modules', '.next', 'e2e', 'dist'],
    // next-intl/middleware 가 확장자 없이 `next/server` 를 import 해 Node ESM 에서 풀리지 않는다
    server: { deps: { inline: ['next-intl'] } },
  },
});

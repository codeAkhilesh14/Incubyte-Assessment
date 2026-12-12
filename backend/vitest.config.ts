import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    setupFiles: ['./tests/setup.ts'],
    fileParallelism: false,
    hookTimeout: 120000,
    coverage: { include: ['src/**'], exclude: ['src/index.ts', 'src/scripts/**', 'src/config/connectDB.ts', 'src/types/**'] },
  },
})

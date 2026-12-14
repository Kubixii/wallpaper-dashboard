import { copyFileSync, cpSync, existsSync } from 'fs';

import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/app.ts'],
  format: ['cjs'],
  clean: true,
  onSuccess: async () => {
    if (existsSync('database')) {
      cpSync('database', 'dist/database', { recursive: true });
    }
  },
});

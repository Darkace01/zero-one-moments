import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from '@tanstack/react-start/config';
import tsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  server: {
    // Native modules cannot be bundled by Rollup/Nitro – mark them external
    // so they are resolved from node_modules at runtime.
    externals: {
      external: ['better-sqlite3'],
    },
  },
  vite: {
    plugins: [tailwindcss(), tsConfigPaths()],
  },
});

import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Chemins relatifs : fonctionne sur GitHub Pages (sous-dossier) comme en local.
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});

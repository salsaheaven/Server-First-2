// Einstellungen für Vite (startet das Spiel lokal und baut die fertige Version)
// und für Vitest (führt die Tests aus).
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  // Relative Pfade, damit das Spiel auf GitHub Pages in einem Unterordner läuft.
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
  },
});

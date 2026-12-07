// Einstellungen für Svelte: TypeScript in .svelte-Dateien erlauben.
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
};

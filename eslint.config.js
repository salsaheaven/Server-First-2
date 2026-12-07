// Regeln für ESLint. Die wichtigsten Leitplanken für alle Agenten stehen hier:
// kein `any`, kein Math.random(), und die Logik darf UI und Szene nie importieren.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...svelte.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Zufall nur über die Klasse Random aus src/core/.' },
      ],
    },
  },
  {
    // Die Logik kennt keine Oberfläche: kein Import aus ui/ oder scene/, kein document/window.
    files: ['src/core/**', 'src/systems/**', 'src/data/**'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/ui/**', '**/scene/**'], message: 'Die Logik darf UI und Szene nicht importieren.' },
            { group: ['pixi.js', 'svelte', 'svelte/*'], message: 'Die Logik darf UI und Szene nicht importieren.' },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'document', message: 'Die Logik kennt kein document.' },
        { name: 'window', message: 'Die Logik kennt kein window.' },
      ],
    },
  },
);

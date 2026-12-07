// Prüft, dass keine Quelldatei länger als 250 Zeilen ist.
// Kleine Dateien bleiben für Menschen und KI-Agenten gut lesbar (siehe AGENTS.md).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_LINES = 250;
const FOLDERS = ['src', 'tests', 'tools'];
const ENDINGS = ['.ts', '.svelte', '.js', '.mjs', '.css'];

// Sammelt alle Dateien in einem Ordner und seinen Unterordnern.
function collectFiles(folder) {
  const files = [];
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      files.push(...collectFiles(path));
    } else if (ENDINGS.some((ending) => name.endsWith(ending))) {
      files.push(path);
    }
  }
  return files;
}

let tooLong = 0;
for (const folder of FOLDERS) {
  for (const file of collectFiles(folder)) {
    const lines = readFileSync(file, 'utf8').split('\n').length;
    if (lines > MAX_LINES) {
      console.error(`Zu lang: ${file} hat ${lines} Zeilen (erlaubt: ${MAX_LINES}).`);
      tooLong += 1;
    }
  }
}

if (tooLong > 0) {
  process.exit(1);
}
console.log(`Dateigröße ok: keine Datei über ${MAX_LINES} Zeilen.`);

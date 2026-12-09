// colors: liest die Farben der Szene aus den CSS-Variablen (src/ui/app.css).
// So gibt es auch in der Szene keine festen Farben im Code.

// Die Farben, die die Szene braucht.
export interface SceneColors {
  card: string;
  wood: string;
  text: string;
  textSoft: string;
  green: string;
  sun: string;
  hit: string;
  heal: string;
  bg: string;
}

// Liest eine CSS-Variable. Fehlt sie, ist das ein Programmierfehler in app.css.
function readVar(name: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (value === '') {
    throw new Error(`Szene: CSS-Variable ${name} fehlt in app.css.`);
  }
  return value;
}

// Liest alle Farben der Szene.
export function readSceneColors(): SceneColors {
  return {
    card: readVar('--card'),
    wood: readVar('--wood'),
    text: readVar('--text'),
    textSoft: readVar('--text-soft'),
    green: readVar('--green'),
    sun: readVar('--sun'),
    hit: readVar('--hit'),
    heal: readVar('--heal'),
    bg: readVar('--bg'),
  };
}

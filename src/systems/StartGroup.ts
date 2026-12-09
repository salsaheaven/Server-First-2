// Baut aus den Daten der Startgruppe echte Helden für den Saisonstart.
// Jeder Aufruf liefert neue Helden-Objekte, damit sich die Aufrufe nicht beeinflussen.

import { START_GROUP } from '../data/startGroup';
import { Hero } from './Hero';

// Erzeugt die 5 Start-Helden in derselben Reihenfolge wie in START_GROUP.
// Alle starten auf Level 1 ohne EP und ohne Ausrüstung (so legt sie der Hero-Konstruktor an).
export function createStartGroup(): Hero[] {
  return START_GROUP.map(
    (entry) =>
      new Hero({
        id: entry.id,
        name: entry.name,
        classId: entry.classId,
        rarity: entry.rarity,
      }),
  );
}

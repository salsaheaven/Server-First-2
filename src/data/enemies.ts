// Gegner der Dungeons und Raids. Die Werte sind Startwerte fürs Balancing.
// Gemessen mit `npm run messung:kampf` (Ziele und Ergebnis: KONZEPT.md, Entscheidungs-Protokoll 2026-12-09 „Balancing Moosgrotte“).

import type { EnemyData } from '../core/types';

// --- Dungeon 1: Die Moosgrotte (Schwerpunkt Unterbrechen) ---

export const PILZLING: EnemyData = {
  id: 'pilzling', name: 'Pilzling', isBoss: false,
  maxHealth: 110, power: 14, armor: 0, mechanics: [],
};

export const SPORENWIRKER: EnemyData = {
  id: 'sporenwirker', name: 'Sporenwirker', isBoss: false,
  maxHealth: 260, power: 20, armor: 5,
  mechanics: [
    { id: 'schlafzauber', name: 'Schlafzauber', counter: 'interrupt', everyRounds: 3, power: 2.5 },
  ],
};

export const PILZMUTTER_MORLA: EnemyData = {
  id: 'morla', name: 'Pilzmutter Morla', isBoss: true,
  maxHealth: 1400, power: 78, armor: 20,
  mechanics: [
    { id: 'schlafsporen', name: 'Schlafsporen', counter: 'interrupt', everyRounds: 3, power: 2.5 },
  ],
};

// --- Raid: Die Wolkenzitadelle, Boss 1: Die Sturmzwillinge (prüfen Unterbrechen mit beiden Gruppen) ---
// Beide zaubern gleichzeitig (Doppelzauber). Stirbt einer, wird der andere stärker (Sturmbund).

const STURMBUND = { id: 'sturmbund', name: 'Sturmbund', powerBonus: 5.0 };  // der Überlebende macht 6-fachen Schaden

export const BLITZ: EnemyData = {
  id: 'blitz', name: 'Blitz', isBoss: true,
  maxHealth: 3400, power: 65, armor: 25,
  mechanics: [
    { id: 'doppelzauber', name: 'Doppelzauber', counter: 'interrupt', everyRounds: 2, power: 2.2 },
  ],
  bond: STURMBUND,
};

export const DONNER: EnemyData = {
  id: 'donner', name: 'Donner', isBoss: true,
  maxHealth: 3400, power: 65, armor: 25,
  mechanics: [
    { id: 'doppelzauber', name: 'Doppelzauber', counter: 'interrupt', everyRounds: 2, power: 2.2 },
  ],
  bond: STURMBUND,
};

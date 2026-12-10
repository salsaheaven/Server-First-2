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

// --- Dungeon 2: Der Flüsterwald (Schwerpunkt Fluch lösen) ---

export const WURZELWICHTEL: EnemyData = {
  id: 'wurzelwichtel', name: 'Wurzelwichtel', isBoss: false,
  maxHealth: 260, power: 28, armor: 8, mechanics: [],
};

export const DORNENHEXE: EnemyData = {
  id: 'dornenhexe', name: 'Dornenhexe', isBoss: false,
  maxHealth: 520, power: 34, armor: 10,
  mechanics: [
    { id: 'dornenfluch', name: 'Dornenfluch', counter: 'cleanse', everyRounds: 3, power: 0.9, duration: 3 },
  ],
};

export const WEIDENMANN: EnemyData = {
  id: 'weidenmann', name: 'Der alte Weidenmann', isBoss: true,
  maxHealth: 5400, power: 200, armor: 35,
  mechanics: [
    { id: 'dornenranken', name: 'Dornenranken', counter: 'cleanse', everyRounds: 3, power: 1.3, duration: 3 },
  ],
};

// --- Raid: Die Wolkenzitadelle, Boss 2: Mutter Nebelmotte (prüft Fluch lösen) ---
// Sie und ihre zwei Nebelfalter verfluchen mit dem Nebelschleier öfter, als zwei Fluch-Löser schaffen.
// Dazu wirft sie Mottenstaub auf alle, der unterbrochen werden muss.

export const NEBELFALTER: EnemyData = {
  id: 'nebelfalter', name: 'Nebelfalter', isBoss: false,
  maxHealth: 1500, power: 40, armor: 10,
  mechanics: [
    { id: 'nebelschleier', name: 'Nebelschleier', counter: 'cleanse', everyRounds: 3, power: 1.5, duration: 4 },
  ],
};

export const NEBELMOTTE: EnemyData = {
  id: 'nebelmotte', name: 'Mutter Nebelmotte', isBoss: true,
  maxHealth: 7000, power: 150, armor: 30,
  mechanics: [
    { id: 'nebelschleier', name: 'Nebelschleier', counter: 'cleanse', everyRounds: 2, power: 2.0, duration: 4 },
    { id: 'mottenstaub', name: 'Mottenstaub', counter: 'interrupt', everyRounds: 5, power: 1.8 },
  ],
};

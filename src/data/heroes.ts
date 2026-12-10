// Zahlen rund um Helden: Seltenheit, Level und Erfahrung, Wirkung der Ausrüstung.
// Alle Zahlen sind Startwerte fürs Balancing.

import type { HeroRarityData } from '../core/types';

// Seltenheit eines Helden: erhöht nur die Grundwerte (KONZEPT.md, Abschnitt 3.1).
export const HERO_RARITIES: readonly HeroRarityData[] = [
  { id: 'green', statMultiplier: 1.0 },
  { id: 'blue', statMultiplier: 1.05 },
  { id: 'purple', statMultiplier: 1.1 },
  { id: 'orange', statMultiplier: 1.15 },
];

// Level und Erfahrung: EP bis zum nächsten Level = base + perLevel × (Level − 1).
export const XP_RULES = {
  maxLevel: 20,
  base: 100,
  perLevel: 50,
} as const;

// So viel bringt 1 Item-Level je Ausrüstungsplatz.
export const ITEM_STATS_PER_LEVEL = {
  weapon: { health: 0, power: 1, armor: 0 },
  armor: { health: 3, power: 0, armor: 2 },
  trinket: { health: 2, power: 0.5, armor: 0 },
} as const;

// Wirkung der Zusatzwerte eines Items (jeder Zusatzwert zählt einmal).
export const EXTRA_STAT_EFFECTS = {
  critChancePerCrit: 0.05,     // "Krit": +5 % kritische Trefferchance
  powerBonusPerHaste: 0.08,    // "Tempo": +8 % Kraft
  healthBonusPerHealth: 0.1,   // "Leben": +10 % Leben
} as const;

// Grundchance auf einen kritischen Treffer (doppelte Wirkung).
export const BASE_CRIT_CHANCE = 0.05;

// Größe und Aufbau einer Gruppe (KONZEPT.md, Abschnitt 3.2): 1 Tank, 1 Heiler, 3 Schaden.
export const GROUP_ROLES = {
  tank: 1,
  healer: 1,
  damage: 3,
} as const;

// Auf diesen Levels gibt es eine Level-Up-Wahl „1 aus 3“ (KONZEPT.md, Abschnitt 3.1).
export const LEVEL_UP_CHOICE_LEVELS: readonly number[] = [5, 10, 15, 20];

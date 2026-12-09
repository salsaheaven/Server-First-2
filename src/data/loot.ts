// Zahlen rund um Beute: Gewichte der Dungeon-Kiste und Pity (KONZEPT.md, Abschnitt 5.2).
// Alle Zahlen sind Startwerte fürs Balancing.

import type { RarityId } from '../core/types';

// Wie oft eine Seltenheit aus einer Dungeon-Kiste kommt (relativ zueinander, Summe 100).
// Orange gibt es nur im Raid, deshalb 0.
export const DUNGEON_CHEST_WEIGHTS: Readonly<Record<RarityId, number>> = {
  grey: 25,
  white: 35,
  green: 25,
  blue: 12,
  purple: 3,
  orange: 0,
};

// Pity: Nach so vielen Kisten am Stück ohne minRarity oder besser ist die nächste garantiert mindestens minRarity.
export const CHEST_PITY: { chestsWithoutRare: number; minRarity: RarityId } = {
  chestsWithoutRare: 7,
  minRarity: 'blue',
};

// Raid-Beute „1 aus 3“ (KONZEPT.md, Abschnitt 5.3): so viele Karten, und wie oft eine Seltenheit pro Karte kommt (Summe 100).
// Orange gibt es nur hier.
export const RAID_LOOT: { choices: number; rarityWeights: Readonly<Record<RarityId, number>> } = {
  choices: 3,
  rarityWeights: { grey: 0, white: 0, green: 0, blue: 60, purple: 35, orange: 5 },
};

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

// Die Dungeons mit ihren Begegnungen und Belohnungen (KONZEPT.md, Abschnitt 6).
// Alle Zahlen sind Startwerte fürs Balancing.

import type { DungeonData } from '../core/types';
import { DORNENHEXE, PILZLING, PILZMUTTER_MORLA, SPORENWIRKER, WEIDENMANN, WURZELWICHTEL } from './enemies';

// Dungeon 1: Die Moosgrotte (Level 1–5, Schwerpunkt Unterbrechen).
// Voller Lauf = 3 × 50 + 50 = 200 EP für jeden Helden der Gruppe.
export const MOOSGROTTE: DungeonData = {
  id: 'moosgrotte',
  name: 'Die Moosgrotte',
  minLevel: 1,
  maxLevel: 5,
  encounters: [
    [PILZLING, PILZLING, PILZLING],
    [SPORENWIRKER, SPORENWIRKER],
    [PILZMUTTER_MORLA],
  ],
  chestItemLevel: 5,
  xpPerEncounter: 50,
  xpBossBonus: 50,
};

// Dungeon 2: Der Flüsterwald (Level 5–10, Schwerpunkt Fluch lösen). Offen, sobald Morla einmal lag.
// Voller Lauf = 3 × 75 + 75 = 300 EP für jeden Helden der Gruppe.
export const FLUESTERWALD: DungeonData = {
  id: 'fluesterwald',
  name: 'Der Flüsterwald',
  minLevel: 5,
  maxLevel: 10,
  encounters: [
    [WURZELWICHTEL, WURZELWICHTEL, WURZELWICHTEL],
    [DORNENHEXE, DORNENHEXE],
    [WEIDENMANN],
  ],
  chestItemLevel: 9,
  xpPerEncounter: 75,
  xpBossBonus: 75,
};

// Alle Dungeons in ihrer Reihenfolge.
export const DUNGEONS: readonly DungeonData[] = [MOOSGROTTE, FLUESTERWALD];

// Training: Wer an einem Tag nicht im Dungeon ist, bekommt diesen Anteil der EP eines vollen Laufs (KONZEPT.md, Abschnitt 3.2).
export const TRAINING_XP_SHARE = 0.3;

// Gegner der Dungeons und Raids. Die Werte sind Startwerte fürs Balancing.

import type { EnemyData } from '../core/types';

// --- Dungeon 1: Die Moosgrotte (Schwerpunkt Unterbrechen) ---

export const PILZLING: EnemyData = {
  id: 'pilzling', name: 'Pilzling', isBoss: false,
  maxHealth: 60, power: 8, armor: 0, mechanics: [],
};

export const SPORENWIRKER: EnemyData = {
  id: 'sporenwirker', name: 'Sporenwirker', isBoss: false,
  maxHealth: 140, power: 12, armor: 5,
  mechanics: [
    { id: 'schlafzauber', name: 'Schlafzauber', counter: 'interrupt', everyRounds: 3, power: 0.8 },
  ],
};

export const PILZMUTTER_MORLA: EnemyData = {
  id: 'morla', name: 'Pilzmutter Morla', isBoss: true,
  maxHealth: 900, power: 25, armor: 20,
  mechanics: [
    { id: 'schlafsporen', name: 'Schlafsporen', counter: 'interrupt', everyRounds: 3, power: 1.2 },
  ],
};

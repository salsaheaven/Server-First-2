// Zahlen und Namen rund um die Rivalen-Gilden (KONZEPT.md, Abschnitt 8.1).
// Alle Zahlen sind Startwerte fürs Balancing (Bronze-Liga: Gilden, die oft wipen).

import type { RivalBossPace, RivalData } from '../core/rivalTypes';

// So viele Rivalen gibt es auf einem Server.
export const RIVAL_RULES = {
  perServer: 4,
} as const;

// Diese id steht in Kills und Rangliste für die eigene Gilde.
export const PLAYER_GUILD_ID = 'spieler';

// Der Pool, aus dem zu Saisonbeginn die Rivalen gezogen werden.
export const RIVAL_POOL: readonly RivalData[] = [
  { id: 'eisenfaust', name: 'Eisenfaust', skill: 1.3, luck: 0 },
  { id: 'kuchenkrieger', name: 'Die Kuchenkrieger', skill: 0.8, luck: 0.1 },
  { id: 'mondlicht', name: 'Mondlicht', skill: 1.0, luck: 0 },
  { id: 'nordwind', name: 'Nordwind', skill: 1.1, luck: -0.05 },
  { id: 'spaetschicht', name: 'Die Spätschicht', skill: 0.9, luck: 0.05 },
  { id: 'funkenflug', name: 'Funkenflug', skill: 0.7, luck: 0.05 },
];

// Tempo der Rivalen je Raid-Boss, in der Reihenfolge der Bosse in WOLKENZITADELLE.
export const RIVAL_BOSS_PACE: readonly RivalBossPace[] = [
  { startWeek: 2, startChance: 0.15, perWeek: 0.3, maxChance: 0.9 },
  { startWeek: 3, startChance: 0.1, perWeek: 0.25, maxChance: 0.85 },
];

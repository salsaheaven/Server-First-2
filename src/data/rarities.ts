// Die 6 Seltenheiten und die möglichen Zusatzwerte eines Items.
// Alle Zahlen und Texte stehen hier in den Daten, nicht in der Logik.

import type { ExtraStatData, RarityData } from '../core/types';

// Die Seltenheiten in fester Reihenfolge: von gewöhnlich (Grau) bis legendär (Orange).
// itemLevelBonus sagt, wie viel Item-Level die Seltenheit dazugibt.
// extraStatCount sagt, wie viele verschiedene Zusatzwerte ein Item dieser Seltenheit hat.
export const RARITIES: readonly RarityData[] = [
  { id: 'grey', name: 'Grau', cssVar: '--rarity-grey', itemLevelBonus: 0, extraStatCount: 0 },
  { id: 'white', name: 'Weiß', cssVar: '--rarity-white', itemLevelBonus: 2, extraStatCount: 0 },
  { id: 'green', name: 'Grün', cssVar: '--rarity-green', itemLevelBonus: 4, extraStatCount: 1 },
  { id: 'blue', name: 'Blau', cssVar: '--rarity-blue', itemLevelBonus: 6, extraStatCount: 1 },
  { id: 'purple', name: 'Lila', cssVar: '--rarity-purple', itemLevelBonus: 8, extraStatCount: 2 },
  { id: 'orange', name: 'Orange', cssVar: '--rarity-orange', itemLevelBonus: 10, extraStatCount: 2 },
];

// Die möglichen Zusatzwerte mit ihren Anzeigenamen.
export const EXTRA_STATS: readonly ExtraStatData[] = [
  { id: 'crit', name: 'Krit' },
  { id: 'haste', name: 'Tempo' },
  { id: 'health', name: 'Leben' },
];

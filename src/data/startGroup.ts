// Die Startgruppe der ersten Saison (KONZEPT.md, Abschnitt 4.2a).
// Das sind reine Daten: Name, Klasse und Seltenheit jedes Start-Helden.
// Daraus baut src/systems/StartGroup.ts frische Helden für den Saisonstart.

import type { ClassId, HeroRarityId } from '../core/types';

// Ein Eintrag der Startgruppe, bevor daraus ein echter Held gebaut wird.
export interface StartHeroData {
  id: string;
  name: string;
  classId: ClassId;
  rarity: HeroRarityId;
}

// Die 5 Start-Helden in fester Reihenfolge, alle mit Seltenheit "green".
export const START_GROUP: readonly StartHeroData[] = [
  { id: 'kaffeetank', name: 'Kaffeetank', classId: 'guardian', rarity: 'green' },
  { id: 'omagerda', name: 'OmaGerda', classId: 'priestess', rarity: 'green' },
  { id: 'xxschattenxx', name: 'xXSchattenXx', classId: 'rogue', rarity: 'green' },
  { id: 'messerjoe', name: 'Messerjoe', classId: 'rogue', rarity: 'green' },
  { id: 'funkelfee', name: 'Funkelfee', classId: 'mage', rarity: 'green' },
];

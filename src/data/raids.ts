// Zahlen und Inhalte rund um den Raid (KONZEPT.md, Abschnitt 7.1).
// Alle Zahlen sind Startwerte fürs Balancing.

import type { ClassId, Role } from '../core/types';

// Größe und Aufbau eines Raids: 10 Spieler = 2 Gruppen, also 2 Tanks, 2 Heiler, 6 Schaden.
export const RAID_ROLES: Readonly<Record<Role, number>> = {
  tank: 2,
  healer: 2,
  damage: 6,
};

// Ein Gast-Spieler: füllt einen freien Platz im Raid (ca. 70 % Stärke, kein Konter).
export interface RaidGuestData {
  name: string;
  classId: ClassId;
}

// Die Gast-Spieler je Rolle. Freie Plätze werden von vorne nach hinten aufgefüllt.
// Je Rolle gibt es genau so viele Gäste wie Plätze in RAID_ROLES.
export const RAID_GUESTS: Readonly<Record<Role, readonly RaidGuestData[]>> = {
  tank: [
    { name: 'Schildmaid_Ina', classId: 'guardian' },
    { name: 'Brummbart', classId: 'bearwarden' },
  ],
  healer: [
    { name: 'Pflasterpaul', classId: 'priestess' },
    { name: 'Regenmacher', classId: 'shaman' },
  ],
  damage: [
    { name: 'Dolchdieter', classId: 'rogue' },
    { name: 'Feuerfritz', classId: 'mage' },
    { name: 'Zauberzora', classId: 'mage' },
    { name: 'Pfeilchen', classId: 'huntress' },
    { name: 'Axtanne', classId: 'berserker' },
    { name: 'Schleichkatze', classId: 'rogue' },
  ],
};

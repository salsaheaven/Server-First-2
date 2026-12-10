// Zahlen und Inhalte rund um den Raid (KONZEPT.md, Abschnitt 7.1).
// Alle Zahlen sind Startwerte fürs Balancing.

import type { ClassId, RaidData, Role } from '../core/types';
import { BLITZ, DONNER, NEBELFALTER, NEBELMOTTE } from './enemies';
import { LANTERNS, ONE_BY_ONE } from './tactics';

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

// EP am Raid-Tag für jeden eigenen Helden im Raid (Gäste bekommen nichts):
// perAttempt, sobald der Raid mindestens einen Boss versucht hat, plus killBonus je gelegtem Boss.
export const RAID_XP = {
  perAttempt: 200,
  killBonus: 100,
} as const;

// Der Raid in Version 1 (KONZEPT.md, Abschnitt 7.2). Bisher ist nur Boss 1 fertig, die anderen folgen.
// lootItemLevel ist das Grund-Item-Level der Beute „1 aus 3“ (dazu kommt der Zuschlag der Seltenheit).
export const WOLKENZITADELLE: RaidData = {
  id: 'wolkenzitadelle',
  name: 'Die Wolkenzitadelle',
  bosses: [
    { id: 'sturmzwillinge', name: 'Die Sturmzwillinge', enemies: [BLITZ, DONNER], bossTactic: ONE_BY_ONE, lootItemLevel: 8 },
    { id: 'nebelmotte', name: 'Mutter Nebelmotte', enemies: [NEBELFALTER, NEBELMOTTE, NEBELFALTER], bossTactic: LANTERNS, lootItemLevel: 11 },
  ],
};

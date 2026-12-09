// GroupRules: Ist eine Gruppe für den Dungeon erlaubt? (KONZEPT.md, Abschnitt 3.2)
// Eine Gruppe hat genau 1 Tank, 1 Heiler und 3 Schaden, alle aus dem Kader, keiner doppelt.

import type { GroupAssignment, GroupProblem } from '../core/types';
import { DUNGEONS } from '../data/dungeons';
import { GROUP_ROLES } from '../data/heroes';
import type { Hero } from './Hero';

// Prüft eine Gruppe und liefert das erste Problem (oder undefined, wenn alles passt).
// Reihenfolge: Dungeon, Größe, doppelte Helden, unbekannte Helden, Rollen.
export function checkGroup(roster: readonly Hero[], assignment: GroupAssignment): GroupProblem | undefined {
  if (!DUNGEONS.some((dungeon) => dungeon.id === assignment.dungeonId)) {
    return 'unknownDungeon';
  }

  const groupSize = GROUP_ROLES.tank + GROUP_ROLES.healer + GROUP_ROLES.damage;
  if (assignment.heroIds.length !== groupSize) {
    return 'size';
  }

  if (new Set(assignment.heroIds).size !== assignment.heroIds.length) {
    return 'duplicate';
  }

  const members: Hero[] = [];
  for (const heroId of assignment.heroIds) {
    const hero = roster.find((entry) => entry.id === heroId);
    if (hero === undefined) {
      return 'unknownHero';
    }
    members.push(hero);
  }

  // Rollen zählen und mit dem vorgegebenen Aufbau vergleichen.
  const roles = members.map((hero) => hero.getClass().role);
  const count = (role: string): number => roles.filter((entry) => entry === role).length;
  if (count('tank') !== GROUP_ROLES.tank || count('healer') !== GROUP_ROLES.healer || count('damage') !== GROUP_ROLES.damage) {
    return 'roles';
  }

  return undefined;
}

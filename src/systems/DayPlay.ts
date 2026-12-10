// DayPlay: was an einem Dungeon-Tag und an einem Raid-Tag passiert (KONZEPT.md, Abschnitte 2, 3.2 und 7).
// Game ruft diese Funktionen in endDay() auf und baut aus dem Ergebnis den Tagesbericht.
// Wer an einem Tag keine Aufgabe hat, trainiert (ein Anteil der EP eines vollen Dungeon-Laufs).

import type { Random } from '../core/Random';
import type { ChestResult, DayTask, DungeonData, DungeonRunResult, GroupAssignment, HeroDayResult, RaidDayResult } from '../core/types';
import { DUNGEONS, TRAINING_XP_SHARE } from '../data/dungeons';
import { runDungeon } from './DungeonRun';
import type { Hero } from './Hero';
import type { RaidSeason } from './RaidSeason';

// Was die Tages-Funktionen vom Spiel brauchen (gebündelt, damit die Aufrufe kurz bleiben).
export interface DayContext {
  heroes: readonly Hero[];                              // der ganze Kader
  random: Random;
  openChest: (dungeon: DungeonData) => ChestResult;    // öffnet eine Kiste und verteilt das Item (macht Game)
}

// Was an einem Tag passiert ist, bevor daraus der Tagesbericht wird.
export interface DayOutcome {
  xpByHero: Map<string, number>;
  taskByHero: Map<string, DayTask>;   // fehlt ein Held, hat er trainiert
  dungeonRun?: DungeonRunResult;
  chest?: ChestResult;
  raid?: RaidDayResult;
}

// Sucht einen Dungeon nach id. Eine unbekannte id ist ein Programmierfehler.
function getDungeon(id: string): DungeonData {
  const dungeon = DUNGEONS.find((entry) => entry.id === id);
  if (dungeon === undefined) {
    throw new Error(`DayPlay: Unbekannter Dungeon "${id}".`);
  }
  return dungeon;
}

// Der erste Dungeon: Nach ihm richtet sich das Training, solange keine Gruppe unterwegs ist.
function getFirstDungeon(): DungeonData {
  const dungeon = DUNGEONS[0];
  if (dungeon === undefined) {
    throw new Error('DayPlay: Es gibt keinen Dungeon.');
  }
  return dungeon;
}

// Sucht einen Helden im Kader. Eine unbekannte id ist ein Programmierfehler.
function findHero(heroes: readonly Hero[], heroId: string): Hero {
  const hero = heroes.find((entry) => entry.id === heroId);
  if (hero === undefined) {
    throw new Error(`DayPlay: Unbekannter Held "${heroId}".`);
  }
  return hero;
}

// Training: Alle Helden außer busyIds bekommen einen Anteil der EP eines vollen Laufs durch den Dungeon.
// Liefert die EP je trainiertem Held.
function giveTrainingXp(heroes: readonly Hero[], busyIds: readonly string[], dungeon: DungeonData): Map<string, number> {
  const fullRunXp = dungeon.encounters.length * dungeon.xpPerEncounter + dungeon.xpBossBonus;
  const xp = Math.round(fullRunXp * TRAINING_XP_SHARE);
  const result = new Map<string, number>();
  for (const hero of heroes) {
    if (!busyIds.includes(hero.id)) {
      hero.addXp(xp);
      result.set(hero.id, xp);
    }
  }
  return result;
}

// Gibt den Helden mit den angegebenen ids die gleichen EP und merkt sich ihre Aufgabe.
function giveTaskXp(context: DayContext, heroIds: readonly string[], xp: number, task: DayTask, outcome: DayOutcome): void {
  for (const heroId of heroIds) {
    findHero(context.heroes, heroId).addXp(xp);
    outcome.xpByHero.set(heroId, xp);
    outcome.taskByHero.set(heroId, task);
  }
}

// Ein Dungeon-Tag: Die Gruppe läuft ihren Dungeon und öffnet danach eine Kiste, alle anderen trainieren.
// Ohne Gruppe trainieren alle (nach dem ersten Dungeon).
export function playDungeonDay(context: DayContext, group: GroupAssignment | undefined): DayOutcome {
  if (group === undefined) {
    return { xpByHero: giveTrainingXp(context.heroes, [], getFirstDungeon()), taskByHero: new Map() };
  }
  const dungeon = getDungeon(group.dungeonId);
  const groupHeroes = group.heroIds.map((heroId) => findHero(context.heroes, heroId));
  const dungeonRun = runDungeon(groupHeroes, dungeon, context.random);
  const outcome: DayOutcome = { xpByHero: giveTrainingXp(context.heroes, group.heroIds, dungeon), taskByHero: new Map(), dungeonRun };
  giveTaskXp(context, group.heroIds, dungeonRun.xpPerHero, 'dungeon', outcome);
  outcome.chest = context.openChest(dungeon);
  return outcome;
}

// Ein Raid-Tag: Der Raid kämpft mit der gewählten Taktik, die eigenen Helden im Raid bekommen Raid-EP, die Bank trainiert.
// Liegen diese Woche schon alle Bosse, trainieren alle.
export function playRaidDay(context: DayContext, raidSeason: RaidSeason, tacticId: string | undefined): DayOutcome {
  const raid = raidSeason.playDay(context.heroes, tacticId, context.random);
  const guestIds = raid.guests.map((guest) => guest.id);
  const raidIds = raid.attempts.length === 0 ? [] : raid.fighterIds.filter((heroId) => !guestIds.includes(heroId));
  const outcome: DayOutcome = { xpByHero: giveTrainingXp(context.heroes, raidIds, getFirstDungeon()), taskByHero: new Map(), raid };
  giveTaskXp(context, raidIds, raid.xpPerHero, 'raid', outcome);
  return outcome;
}

// Baut für jeden Helden des Kaders (in Kader-Reihenfolge) sein Tagesergebnis für den Bericht.
// levelsBefore: das Level jedes Helden vor dem Tag. Wer keine Aufgabe hatte, hat trainiert.
export function buildHeroResults(heroes: readonly Hero[], outcome: DayOutcome, levelsBefore: ReadonlyMap<string, number>): HeroDayResult[] {
  return heroes.map((hero) => ({
    heroId: hero.id,
    task: outcome.taskByHero.get(hero.id) ?? 'training',
    xpGained: outcome.xpByHero.get(hero.id) ?? 0,
    levelBefore: levelsBefore.get(hero.id) ?? hero.getLevel(),
    levelAfter: hero.getLevel(),
    itemLevelAfter: hero.getItemLevel(),
  }));
}

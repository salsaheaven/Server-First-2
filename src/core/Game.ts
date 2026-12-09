// Game: hält den ganzen Spielzustand einer Saison zusammen (Tag, Kader, Gruppe, Kisten-Pity, Zufall)
// und spielt mit endDay() einen Tag durch (KONZEPT.md, Abschnitte 2 und 3.2).
// Die Oberfläche ruft nur Methoden von Game auf und verändert den Zustand nie direkt.
// Es gibt keine Spieluhr: Alles, was Zeit braucht, passiert in endDay().

import type { ChestResult, DayReport, DungeonData, DungeonRunResult, GroupAssignment, GroupProblem, HeroDayResult } from './types';
import { Random, type RandomSaveData } from './Random';
import { DUNGEONS, TRAINING_XP_SHARE } from '../data/dungeons';
import { getWeek, getWeekday, isRaidDay, isSeasonOver } from '../systems/Calendar';
import { runDungeon } from '../systems/DungeonRun';
import { checkGroup } from '../systems/GroupRules';
import { Hero, type HeroSaveData } from '../systems/Hero';
import { assignItem } from '../systems/ItemAssignment';
import { LootSystem, type LootSaveData } from '../systems/LootSystem';
import { createStartGroup } from '../systems/StartGroup';

// So wird ein Spielstand gespeichert und wieder geladen.
export interface GameSaveData {
  day: number;
  heroes: HeroSaveData[];
  group?: GroupAssignment;
  loot: LootSaveData;
  random: RandomSaveData;
  chestCount: number;   // so viele Kisten wurden schon geöffnet (für eindeutige Item-ids)
}

// Der Zustand, aus dem ein Game besteht (gebündelt, damit der Konstruktor kurz bleibt).
interface GameState {
  day: number;
  heroes: Hero[];
  group: GroupAssignment | undefined;
  loot: LootSystem;
  random: Random;
  chestCount: number;
}

// Sucht einen Dungeon nach id. Eine unbekannte id ist ein Programmierfehler.
function getDungeon(id: string): DungeonData {
  const dungeon = DUNGEONS.find((entry) => entry.id === id);
  if (dungeon === undefined) {
    throw new Error(`Game: Unbekannter Dungeon "${id}".`);
  }
  return dungeon;
}

// Der erste Dungeon: Nach ihm richtet sich das Training, solange keine Gruppe unterwegs ist.
function getFirstDungeon(): DungeonData {
  const dungeon = DUNGEONS[0];
  if (dungeon === undefined) {
    throw new Error('Game: Es gibt keinen Dungeon.');
  }
  return dungeon;
}

// EP eines vollen Laufs durch einen Dungeon (alle Begegnungen plus Boss-Zuschlag).
function fullRunXp(dungeon: DungeonData): number {
  return dungeon.encounters.length * dungeon.xpPerEncounter + dungeon.xpBossBonus;
}

export class Game {
  private state: GameState;

  private constructor(state: GameState) {
    this.state = state;
  }

  // Startet eine neue Saison an Tag 1 mit der Startgruppe. Noch ist keine Gruppe aufgestellt.
  static newSeason(seed: number): Game {
    return new Game({
      day: 1,
      heroes: createStartGroup(),
      group: undefined,
      loot: new LootSystem(),
      random: new Random(seed),
      chestCount: 0,
    });
  }

  // Der aktuelle Tag (der Tag, der als Nächstes beendet wird).
  getDay(): number {
    return this.state.day;
  }

  // Alle Helden des Kaders in fester Reihenfolge.
  getHeroes(): readonly Hero[] {
    return this.state.heroes;
  }

  // Die aufgestellte Gruppe (oder undefined, wenn keine aufgestellt ist).
  getGroup(): GroupAssignment | undefined {
    return this.state.group === undefined ? undefined : { ...this.state.group, heroIds: [...this.state.group.heroIds] };
  }

  // Ist die Saison vorbei? Dann kann kein Tag mehr beendet werden.
  isSeasonOver(): boolean {
    return isSeasonOver(this.state.day);
  }

  // Prüft eine Gruppe, ohne sie aufzustellen (für die Oberfläche).
  checkGroup(assignment: GroupAssignment): GroupProblem | undefined {
    return checkGroup(this.state.heroes, assignment);
  }

  // Stellt eine Gruppe auf (bleibt für die nächsten Tage stehen) oder löst sie mit undefined auf.
  // Eine nicht erlaubte Gruppe ist ein Programmierfehler: Die Oberfläche prüft vorher mit checkGroup.
  setGroup(assignment: GroupAssignment | undefined): void {
    if (assignment !== undefined) {
      const problem = this.checkGroup(assignment);
      if (problem !== undefined) {
        throw new Error(`Game: Gruppe nicht erlaubt (${problem}).`);
      }
    }
    this.state.group = assignment === undefined ? undefined : { ...assignment, heroIds: [...assignment.heroIds] };
  }

  // Spielt den aktuellen Tag durch und liefert den Tagesbericht. Danach ist der nächste Tag dran.
  // Montag–Freitag: Die Gruppe läuft ihren Dungeon, alle anderen trainieren, danach eine Kiste.
  // Samstag/Sonntag: Raid (folgt in einem eigenen Ticket), bis dahin trainieren alle.
  endDay(): DayReport {
    if (this.isSeasonOver()) {
      throw new Error('Game: Die Saison ist vorbei, es gibt keinen Tag mehr.');
    }
    const day = this.state.day;
    const group = isRaidDay(day) ? undefined : this.state.group;
    const levelsBefore = new Map(this.state.heroes.map((hero) => [hero.id, hero.getLevel()]));

    let dungeonRun: DungeonRunResult | undefined;
    let chest: ChestResult | undefined;
    let xpByHero = new Map<string, number>();

    if (group === undefined) {
      xpByHero = this.giveTrainingXp([], getFirstDungeon());
    } else {
      const dungeon = getDungeon(group.dungeonId);
      dungeonRun = runDungeon(this.groupHeroes(group), dungeon, this.state.random);
      xpByHero = this.giveTrainingXp(group.heroIds, dungeon);
      for (const heroId of group.heroIds) {
        this.findHero(heroId).addXp(dungeonRun.xpPerHero);
        xpByHero.set(heroId, dungeonRun.xpPerHero);
      }
      chest = this.openChest(dungeon);
    }

    const heroes: HeroDayResult[] = this.state.heroes.map((hero) => ({
      heroId: hero.id,
      task: group !== undefined && group.heroIds.includes(hero.id) ? 'dungeon' : 'training',
      xpGained: xpByHero.get(hero.id) ?? 0,
      levelBefore: levelsBefore.get(hero.id) ?? hero.getLevel(),
      levelAfter: hero.getLevel(),
      itemLevelAfter: hero.getItemLevel(),
    }));

    this.state.day += 1;
    return { day, weekday: getWeekday(day), week: getWeek(day), dungeonRun, chest, heroes, seasonOver: this.isSeasonOver() };
  }

  // Training: Alle Helden, die nicht in der Gruppe sind, bekommen einen Anteil der EP eines vollen Laufs durch den Dungeon.
  // (Mit Gruppe zählt deren Dungeon, ohne Gruppe der erste Dungeon.) Liefert die EP je Held.
  private giveTrainingXp(groupIds: readonly string[], dungeon: DungeonData): Map<string, number> {
    const xp = Math.round(fullRunXp(dungeon) * TRAINING_XP_SHARE);
    const result = new Map<string, number>();
    for (const hero of this.state.heroes) {
      if (!groupIds.includes(hero.id)) {
        hero.addXp(xp);
        result.set(hero.id, xp);
      }
    }
    return result;
  }

  // Öffnet die Kiste nach einem Dungeon-Lauf und gibt das Item dem Helden mit dem größten Upgrade im ganzen Kader.
  private openChest(dungeon: DungeonData): ChestResult {
    this.state.chestCount += 1;
    const item = this.state.loot.openDungeonChest(
      { id: `kiste-${this.state.chestCount}`, baseItemLevel: dungeon.chestItemLevel },
      this.state.random,
    );
    const assignment = assignItem(this.state.heroes, item);
    return { item, recipientId: assignment.recipient?.id, upgrade: assignment.upgrade, giftedItem: assignment.giftedItem };
  }

  // Die Helden der Gruppe in der Reihenfolge der Gruppe.
  private groupHeroes(group: GroupAssignment): Hero[] {
    return group.heroIds.map((heroId) => this.findHero(heroId));
  }

  // Sucht einen Helden im Kader. Eine unbekannte id ist ein Programmierfehler.
  private findHero(heroId: string): Hero {
    const hero = this.state.heroes.find((entry) => entry.id === heroId);
    if (hero === undefined) {
      throw new Error(`Game: Unbekannter Held "${heroId}".`);
    }
    return hero;
  }

  // Wandelt den Spielstand in speicherbare Daten um.
  toSaveData(): GameSaveData {
    const data: GameSaveData = {
      day: this.state.day,
      heroes: this.state.heroes.map((hero) => hero.toSaveData()),
      loot: this.state.loot.toSaveData(),
      random: this.state.random.toSaveData(),
      chestCount: this.state.chestCount,
    };
    const group = this.getGroup();
    if (group !== undefined) data.group = group;
    return data;
  }

  // Baut einen Spielstand aus gespeicherten Daten wieder auf.
  static fromSaveData(data: GameSaveData): Game {
    return new Game({
      day: data.day,
      heroes: data.heroes.map((hero) => Hero.fromSaveData(hero)),
      group: data.group === undefined ? undefined : { ...data.group, heroIds: [...data.group.heroIds] },
      loot: LootSystem.fromSaveData(data.loot),
      random: Random.fromSaveData(data.random),
      chestCount: data.chestCount,
    });
  }
}

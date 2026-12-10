// Game: hält den ganzen Spielzustand einer Saison zusammen (Tag, Kader, Gruppe, Kisten-Pity, Zufall, offene Dungeons, Bewerber, Rivalen)
// und spielt mit endDay() einen Tag durch (KONZEPT.md, Abschnitte 2, 3.2 und 7): Mo–Fr Dungeon, Sa/So Raid.
// Die Oberfläche ruft nur Methoden von Game auf und verändert den Zustand nie direkt.
// Es gibt keine Spieluhr: Alles, was Zeit braucht, passiert in endDay().

import type { ChestResult, DayChoices, DayReport, DungeonData, GroupAssignment, GroupProblem, RaidStatus } from './types';
import { Random } from './Random';
import type { GameSaveData, GameState } from './gameTypes';
import type { Applicant } from './applicantTypes';
import type { GuildKill, RankingEntry } from './rivalTypes';
import { APPLICANT_RULES } from '../data/applicants';
import { DUNGEONS } from '../data/dungeons';
import { WOLKENZITADELLE } from '../data/raids';
import { createHeroFromApplicant } from '../systems/Applicants';
import { ApplicantPool } from '../systems/ApplicantPool';
import { getWeek, getWeekday, isRaidDay, isSeasonOver } from '../systems/Calendar';
import { buildHeroResults, playDungeonDay, playRaidDay, type DayContext } from '../systems/DayPlay';
import { getUnlockedDungeons, isDungeonUnlocked } from '../systems/DungeonUnlock';
import { checkGroup } from '../systems/GroupRules';
import { Hero } from '../systems/Hero';
import { assignItem } from '../systems/ItemAssignment';
import { LootSystem } from '../systems/LootSystem';
import type { RaidLootOffer } from '../systems/RaidLoot';
import { RaidSeason } from '../systems/RaidSeason';
import { RivalLeague } from '../systems/RivalLeague';
import { createStartGroup } from '../systems/StartGroup';

export type { GameSaveData } from './gameTypes';

export class Game {
  private state: GameState;

  private constructor(state: GameState) {
    this.state = state;
  }

  // Startet eine neue Saison an Tag 1 mit der Startgruppe und den ersten Bewerbern. Noch ist keine Gruppe aufgestellt.
  static newSeason(seed: number): Game {
    const random = new Random(seed);
    const game = new Game({
      day: 1,
      heroes: createStartGroup(),
      group: undefined,
      loot: new LootSystem(),
      random,
      chestCount: 0,
      raid: RaidSeason.start(WOLKENZITADELLE),
      clearedDungeonIds: [],
      applicants: ApplicantPool.empty(),
      rivals: RivalLeague.start(random),
    });
    game.state.applicants.rollWeek(game.state.random, 1, game.state.heroes);
    return game;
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

  // Die ids der offenen Dungeons in ihrer Reihenfolge (KONZEPT.md, Abschnitt 6):
  // Der erste ist immer offen, jeder weitere, sobald der Boss des vorigen einmal gelegt ist.
  getUnlockedDungeonIds(): string[] {
    return getUnlockedDungeons(DUNGEONS, this.state.clearedDungeonIds).map((dungeon) => dungeon.id);
  }

  // Die Bewerber dieser Woche (KONZEPT.md, Abschnitt 3.3). Nicht genommene gehen am Sonntag.
  getApplicants(): readonly Applicant[] {
    return this.state.applicants.getAll();
  }

  // Ist der Kader voll? Dann kann niemand mehr aufgenommen werden.
  isRosterFull(): boolean {
    return this.state.heroes.length >= APPLICANT_RULES.maxRoster;
  }

  // Nimmt einen Bewerber in den Kader auf (hinten angehängt). Ein voller Kader oder eine
  // unbekannte id ist ein Programmierfehler: Die Oberfläche bietet das dann nicht an.
  hireApplicant(applicantId: string): void {
    const applicant = this.isRosterFull() ? undefined : this.state.applicants.take(applicantId);
    if (applicant === undefined) {
      throw new Error(`Game: Bewerber "${applicantId}" kann nicht aufgenommen werden.`);
    }
    this.state.heroes.push(createHeroFromApplicant(applicant));
  }

  // Die Rangliste des Servers (KONZEPT.md, Abschnitt 8.1): eigene Gilde unter playerName und die Rivalen.
  getRanking(playerName: string): RankingEntry[] {
    return this.state.rivals.getRanking(playerName);
  }

  // Alle ersten Boss-Kills der Saison (eigene Gilde und Rivalen) in ihrer Reihenfolge, z.B. für den Ticker.
  getGuildKills(): readonly GuildKill[] {
    return this.state.rivals.getKills();
  }

  // Prüft eine Gruppe, ohne sie aufzustellen (für die Oberfläche). Ein noch gesperrter Dungeon ist nicht erlaubt.
  checkGroup(assignment: GroupAssignment): GroupProblem | undefined {
    const problem = checkGroup(this.state.heroes, assignment);
    if (problem !== undefined) return problem;
    return isDungeonUnlocked(DUNGEONS, this.state.clearedDungeonIds, assignment.dungeonId) ? undefined : 'lockedDungeon';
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

  // Der nächste Raid-Boss mit Bestwert, Mechaniken und wählbaren Taktiken (undefined: diese Woche liegen alle).
  getRaidStatus(): RaidStatus | undefined {
    return this.state.raid.getStatus();
  }

  // Die Beute „1 aus 3“, die nach einem Boss-Kill noch vergeben werden muss (undefined: keine).
  getPendingRaidLoot(): { bossId: string; offers: RaidLootOffer[] } | undefined {
    return this.state.raid.getPendingOffers(this.state.heroes);
  }

  // Vergibt eine Karte der wartenden Beute (Index 0–2) an den Helden mit dem größten Upgrade.
  chooseRaidLoot(index: number): ChestResult {
    return this.state.raid.chooseLoot(index, this.state.heroes);
  }

  // Spielt den aktuellen Tag durch und liefert den Tagesbericht. Danach ist der nächste Tag dran.
  // Montag–Freitag: Die Gruppe läuft ihren Dungeon, alle anderen trainieren, danach eine Kiste.
  // Samstag/Sonntag: Raid mit der gewählten Taktik; wer keinen Platz hat, trainiert.
  // Wartet noch Raid-Beute, muss sie erst vergeben werden (Programmierfehler, die Oberfläche verhindert das).
  endDay(choices: DayChoices = {}): DayReport {
    if (this.isSeasonOver()) {
      throw new Error('Game: Die Saison ist vorbei, es gibt keinen Tag mehr.');
    }
    if (this.state.raid.hasPendingLoot()) {
      throw new Error('Game: Erst die Raid-Beute vergeben.');
    }
    const day = this.state.day;
    const unlockedBefore = this.getUnlockedDungeonIds();
    const levelsBefore = new Map(this.state.heroes.map((hero) => [hero.id, hero.getLevel()]));
    const context: DayContext = { heroes: this.state.heroes, random: this.state.random, openChest: (dungeon) => this.openChest(dungeon) };
    const outcome = isRaidDay(day)
      ? playRaidDay(context, this.state.raid, choices.tacticId)
      : playDungeonDay(context, this.state.group);

    const heroes = buildHeroResults(this.state.heroes, outcome, levelsBefore);

    // Ein gelegter Dungeon-Boss kann den nächsten Dungeon öffnen.
    const run = outcome.dungeonRun;
    if (run !== undefined && run.bossDefeated && !this.state.clearedDungeonIds.includes(run.dungeonId)) {
      this.state.clearedDungeonIds.push(run.dungeonId);
    }
    const unlockedDungeonId = this.getUnlockedDungeonIds().find((id) => !unlockedBefore.includes(id));
    const guildKills = outcome.raid === undefined ? [] : this.playRivals(day, outcome.raid.killedBossIds);

    this.state.day += 1;
    // Am Montag stehen die gelegten Raid-Bosse wieder auf, und neue Bewerber ersetzen die alten.
    if (!this.isSeasonOver() && getWeekday(this.state.day) === 'monday') {
      this.state.raid.startNewWeek();
      this.state.applicants.rollWeek(this.state.random, getWeek(this.state.day), this.state.heroes);
    }
    return {
      day, weekday: getWeekday(day), week: getWeek(day),
      dungeonRun: outcome.dungeonRun, chest: outcome.chest, raid: outcome.raid, unlockedDungeonId, guildKills,
      heroes, seasonOver: this.isSeasonOver(),
    };
  }

  // Trägt die eigenen Raid-Kills des Tages in die Liga ein (zuerst: bei Gleichstand zählt die eigene Gilde),
  // dann spielen die Rivalen ihren Raid-Tag. Liefert die neuen ersten Kills.
  private playRivals(day: number, killedBossIds: readonly string[]): GuildKill[] {
    const kills: GuildKill[] = [];
    for (const bossId of killedBossIds) {
      const kill = this.state.rivals.recordPlayerKill(bossId, day);
      if (kill !== undefined) kills.push(kill);
    }
    const bossIds = WOLKENZITADELLE.bosses.map((boss) => boss.id);
    return [...kills, ...this.state.rivals.playRaidDay(day, getWeek(day), bossIds, this.state.random)];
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

  // Wandelt den Spielstand in speicherbare Daten um.
  toSaveData(): GameSaveData {
    const data: GameSaveData = {
      day: this.state.day,
      heroes: this.state.heroes.map((hero) => hero.toSaveData()),
      loot: this.state.loot.toSaveData(),
      random: this.state.random.toSaveData(),
      chestCount: this.state.chestCount,
      raid: this.state.raid.toSaveData(),
      clearedDungeonIds: [...this.state.clearedDungeonIds],
      applicants: this.state.applicants.toSaveData(),
      rivals: this.state.rivals.toSaveData(),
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
      raid: RaidSeason.fromSaveData(WOLKENZITADELLE, data.raid),
      clearedDungeonIds: [...data.clearedDungeonIds],
      applicants: ApplicantPool.fromSaveData(data.applicants),
      rivals: RivalLeague.fromSaveData(data.rivals),
    });
  }
}

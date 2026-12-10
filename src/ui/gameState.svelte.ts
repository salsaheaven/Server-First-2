// gameState: die Verbindung zwischen Oberfläche und Spiel.
// Hält das Game, ruft seine Methoden auf, speichert nach jeder Änderung automatisch
// und stellt den aktuellen Stand als einfache, reaktive Daten für die Bildschirme bereit.
// Die Bildschirme lesen nur diese Daten und rufen nur die Methoden hier auf.

import { Game } from '../core/Game';
import { SaveManager, type KeyValueStore } from '../core/SaveManager';
import type { ChestResult, DayReport, GroupAssignment, GroupProblem, RaidStatus, Weekday } from '../core/types';
import type { SceneSpeed } from '../scene/BattleScene';
import type { RaidLootOffer } from '../systems/RaidLoot';
import { getWeek, getWeekday, isRaidDay } from '../systems/Calendar';
import { getDayBattle, type DayBattle } from './battleView';
import { toHeroSheetView, type HeroSheetView } from './heroSheetView';
import { createHeroFromApplicant } from '../systems/Applicants';
import { TEXTS } from '../data/texts';
import { toKillLines, toRankingViews, type KillLineView, type RankingView } from './rivalViews';
import { getRaidBossName, toApplicantView, toDungeonViews, toHeroView, type DungeonView, type HeroView } from './views';

// Welcher Bildschirm gerade zu sehen ist.
// 'group' = Planen vor „Tag beenden“ (an Raid-Tagen zeigt App dort den Raid-Bildschirm),
// 'battle' = Kampf des Tages als Szene, 'raidLoot' = Beute „1 aus 3“ nach einem Boss-Kill, 'dayEnd' = Tagesabschluss.
export type Screen = 'group' | 'battle' | 'raidLoot' | 'dayEnd';

// Die Beute „1 aus 3“, die gerade vergeben werden muss.
export interface RaidLootView {
  bossId: string;
  bossName: string;
  offers: RaidLootOffer[];
}

// Speicher im Browser. Ist localStorage gesperrt (z.B. privater Modus), wird einfach nicht gespeichert.
const browserStore: KeyValueStore = {
  getItem: (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  setItem: (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* nicht speicherbar: Spiel läuft trotzdem weiter */ }
  },
  removeItem: (key) => {
    try { localStorage.removeItem(key); } catch { /* nichts zu tun */ }
  },
};

class GameState {
  private game: Game;
  private readonly saves: SaveManager;

  // Reaktive Daten: Ändern sie sich, zeichnen die Bildschirme neu.
  screen = $state<Screen>('group');
  heroes = $state.raw<HeroView[]>([]);
  day = $state(1);
  weekday = $state<Weekday>('monday');
  week = $state(1);
  raidDay = $state(false);
  seasonOver = $state(false);
  group = $state.raw<GroupAssignment | undefined>(undefined);
  dungeons = $state.raw<DungeonView[]>([]);                      // alle Dungeons, offen oder noch gesperrt
  applicants = $state.raw<HeroView[]>([]);                       // Bewerber dieser Woche, so wie sie in den Kader kämen
  rosterFull = $state(false);                                    // voller Kader: niemand kann mehr aufgenommen werden
  ranking = $state.raw<RankingView[]>([]);                       // Rangliste des Servers, immer aktuell
  todayKills = $state.raw<KillLineView[]>([]);                   // erste Boss-Kills des zuletzt beendeten Tages (für den Ticker)
  lastReport = $state.raw<DayReport | undefined>(undefined);
  raidStatus = $state.raw<RaidStatus | undefined>(undefined);   // nächster Raid-Boss (undefined: diese Woche liegen alle)
  tacticId = $state<string | undefined>(undefined);              // gewählte Taktik für den nächsten Raid-Tag
  raidLoot = $state.raw<RaidLootView | undefined>(undefined);    // wartende Beute (undefined: keine)
  lootPicks = $state.raw<ChestResult[]>([]);                    // heute vergebene Raid-Beute (für den Tagesabschluss)
  dayBattle = $state.raw<DayBattle | undefined>(undefined);     // Kampf des Tages für die Szene (undefined: kein Kampf)
  battleSpeed = $state<SceneSpeed>(1);                           // zuletzt gewähltes Tempo der Szene
  heroSheets = $state.raw<Readonly<Record<string, HeroSheetView>>>({}); // Steckbriefe aller Helden und Bewerber, nach id
  sheetHeroId = $state<string | undefined>(undefined);           // offener Steckbrief (undefined: keiner)

  // Lädt den gespeicherten Spielstand oder startet eine neue Saison.
  constructor(saves: SaveManager) {
    this.saves = saves;
    this.game = saves.load() ?? Game.newSeason(Date.now());
    this.refresh();
    // Wurde das Spiel mit offener Raid-Beute geschlossen, geht es dort weiter.
    if (this.raidLoot !== undefined) this.screen = 'raidLoot';
  }

  // Prüft eine Gruppe, ohne sie aufzustellen (für Hinweise in der Oberfläche).
  checkGroup(assignment: GroupAssignment): GroupProblem | undefined {
    return this.game.checkGroup(assignment);
  }

  // Stellt eine Gruppe auf oder löst sie mit undefined auf.
  setGroup(assignment: GroupAssignment | undefined): void {
    this.game.setGroup(assignment);
    this.afterChange();
  }

  // Nimmt einen Bewerber in den Kader auf. Bei vollem Kader passiert nichts.
  hireApplicant(applicantId: string): void {
    if (this.game.isRosterFull()) return;
    this.game.hireApplicant(applicantId);
    this.afterChange();
  }

  // Wählt die Taktik für den nächsten Raid-Boss (undefined: ohne Taktik).
  chooseTactic(tacticId: string | undefined): void {
    this.tacticId = tacticId;
  }

  // Beendet den Tag. Gab es einen Kampf, kommt zuerst die Szene. Danach nach einem Boss-Kill die Beute „1 aus 3“,
  // sonst gleich der Tagesabschluss. Solange Raid-Beute wartet, passiert nichts.
  endDay(): void {
    if (this.game.isSeasonOver() || this.raidLoot !== undefined) {
      return;
    }
    // Die gewählte Taktik zählt nur, wenn es sie beim nächsten Boss auch gibt.
    const tacticId = this.raidStatus?.tactics.some((tactic) => tactic.id === this.tacticId) === true ? this.tacticId : undefined;
    this.lastReport = this.game.endDay({ tacticId });
    this.todayKills = toKillLines(this.lastReport.guildKills, this.game.getRanking(TEXTS.rivals.playerGuild));
    this.tacticId = undefined;
    this.lootPicks = [];
    this.dayBattle = getDayBattle(this.lastReport);
    this.afterChange();
    if (this.dayBattle !== undefined) this.screen = 'battle';
    else this.finishBattle();
  }

  // Die Szene ist vorbei (oder es gab keinen Kampf): weiter zur Beute bzw. zum Tagesabschluss.
  finishBattle(): void {
    this.screen = this.raidLoot === undefined ? 'dayEnd' : 'raidLoot';
  }

  // Merkt sich das Tempo der Szene für die nächsten Kämpfe.
  setBattleSpeed(speed: SceneSpeed): void {
    this.battleSpeed = speed;
  }

  // Vergibt eine Karte der wartenden Raid-Beute. Ist danach keine Beute mehr übrig, kommt der Tagesabschluss.
  chooseRaidLoot(index: number): void {
    if (this.raidLoot === undefined) {
      return;
    }
    this.lootPicks = [...this.lootPicks, this.game.chooseRaidLoot(index)];
    this.afterChange();
    if (this.raidLoot === undefined) this.screen = 'dayEnd';
  }

  // Wechselt zu einem Bildschirm.
  show(screen: Screen): void {
    this.screen = screen;
  }

  // Öffnet bzw. schließt den Steckbrief eines Helden oder Bewerbers.
  openHeroSheet(heroId: string): void { this.sheetHeroId = heroId; }
  closeHeroSheet(): void { this.sheetHeroId = undefined; }

  // Startet eine neue Saison (der alte Spielstand wird überschrieben).
  newSeason(): void {
    this.game = Game.newSeason(Date.now());
    this.lastReport = undefined;
    this.todayKills = [];
    this.tacticId = undefined;
    this.lootPicks = [];
    this.dayBattle = undefined;
    this.afterChange();
    this.screen = 'group';
  }

  // Nach jeder Änderung: speichern und die reaktiven Daten auffrischen.
  private afterChange(): void {
    this.saves.save(this.game);
    this.refresh();
  }

  // Übernimmt den Stand aus dem Game in die reaktiven Daten.
  private refresh(): void {
    this.heroes = this.game.getHeroes().map((hero) => toHeroView(hero));
    this.seasonOver = this.game.isSeasonOver();
    // Nach dem letzten Tag gibt es keinen Wochentag mehr: dann den letzten Tag anzeigen.
    const shownDay = this.seasonOver ? this.game.getDay() - 1 : this.game.getDay();
    this.day = shownDay;
    this.weekday = getWeekday(shownDay);
    this.week = getWeek(shownDay);
    this.raidDay = isRaidDay(shownDay);
    this.group = this.game.getGroup();
    this.dungeons = toDungeonViews(this.game.getUnlockedDungeonIds());
    this.applicants = this.game.getApplicants().map((applicant) => toApplicantView(applicant));
    const sheetHeroes = [...this.game.getHeroes(), ...this.game.getApplicants().map((applicant) => createHeroFromApplicant(applicant))];
    this.heroSheets = Object.fromEntries(sheetHeroes.map((hero) => [hero.id, toHeroSheetView(hero)]));
    this.rosterFull = this.game.isRosterFull();
    this.ranking = toRankingViews(this.game.getRanking(TEXTS.rivals.playerGuild));
    this.raidStatus = this.game.getRaidStatus();
    const loot = this.game.getPendingRaidLoot();
    this.raidLoot = loot === undefined ? undefined : { ...loot, bossName: getRaidBossName(loot.bossId) };
  }
}

// Der eine Spielzustand der ganzen Oberfläche.
export const gameState = new GameState(new SaveManager(browserStore));

// gameState: die Verbindung zwischen Oberfläche und Spiel.
// Hält das Game, ruft seine Methoden auf, speichert nach jeder Änderung automatisch
// und stellt den aktuellen Stand als einfache, reaktive Daten für die Bildschirme bereit.
// Die Bildschirme lesen nur diese Daten und rufen nur die Methoden hier auf.

import { Game } from '../core/Game';
import { SaveManager, type KeyValueStore } from '../core/SaveManager';
import type { DayReport, GroupAssignment, GroupProblem, Weekday } from '../core/types';
import { getWeek, getWeekday, isRaidDay } from '../systems/Calendar';
import { toHeroView, type HeroView } from './views';

// Welcher Bildschirm gerade zu sehen ist.
export type Screen = 'group' | 'dayEnd';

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
  lastReport = $state.raw<DayReport | undefined>(undefined);

  // Lädt den gespeicherten Spielstand oder startet eine neue Saison.
  constructor(saves: SaveManager) {
    this.saves = saves;
    this.game = saves.load() ?? Game.newSeason(Date.now());
    this.refresh();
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

  // Beendet den Tag und zeigt den Tagesabschluss.
  endDay(): void {
    if (this.game.isSeasonOver()) {
      return;
    }
    this.lastReport = this.game.endDay();
    this.afterChange();
    this.screen = 'dayEnd';
  }

  // Wechselt zu einem Bildschirm.
  show(screen: Screen): void {
    this.screen = screen;
  }

  // Startet eine neue Saison (der alte Spielstand wird überschrieben).
  newSeason(): void {
    this.game = Game.newSeason(Date.now());
    this.lastReport = undefined;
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
    this.day = this.game.getDay();
    // Nach dem letzten Tag gibt es keinen Wochentag mehr: dann den letzten Tag anzeigen.
    const shownDay = this.seasonOver ? this.day - 1 : this.day;
    this.weekday = getWeekday(shownDay);
    this.week = getWeek(shownDay);
    this.raidDay = isRaidDay(shownDay);
    this.group = this.game.getGroup();
  }
}

// Der eine Spielzustand der ganzen Oberfläche.
export const gameState = new GameState(new SaveManager(browserStore));

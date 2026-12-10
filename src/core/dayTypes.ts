// Typen für den Tag-Ablauf: Gruppe, Tagesbericht, Kiste (KONZEPT.md, Abschnitte 2, 3.2 und 5.2).
// Werden über src/core/types.ts mit angeboten, damit alle Typen an einem Ort importiert werden können.

import type { DungeonRunResult, Item, RaidDayResult, Weekday } from './types';
import type { GuildKill } from './rivalTypes';

// Warum eine Gruppe nicht erlaubt ist (für die Oberfläche).
// size = nicht genau 5 Helden, unknownHero = Held nicht im Kader, duplicate = Held doppelt,
// roles = nicht 1 Tank, 1 Heiler, 3 Schaden, unknownDungeon = Dungeon gibt es nicht,
// lockedDungeon = Dungeon ist noch nicht offen (der Boss des vorigen wurde noch nie gelegt).
export type GroupProblem = 'size' | 'unknownHero' | 'duplicate' | 'roles' | 'unknownDungeon' | 'lockedDungeon';

// Die Gruppe für die Dungeon-Tage: welche Helden in welchen Dungeon gehen.
export interface GroupAssignment {
  heroIds: string[];
  dungeonId: string;
}

// Was ein Held an diesem Tag gemacht hat.
export type DayTask = 'dungeon' | 'raid' | 'training';

// Das Tagesergebnis eines Helden.
export interface HeroDayResult {
  heroId: string;
  task: DayTask;
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  itemLevelAfter: number;   // Item-Level nach dem Tag (die große Zahl)
}

// Die Kiste nach einem Dungeon-Lauf und wohin das Item ging.
export interface ChestResult {
  item: Item;
  recipientId: string | undefined;  // undefined: niemand brauchte es, es wurde verschenkt
  upgrade: number;
  giftedItem: Item | undefined;     // verschenktes Item (ersetztes altes oder das neue)
}

// Der Tagesbericht: alles, was der Tagesabschluss anzeigen muss.
export interface DayReport {
  day: number;                      // der Tag, der gerade beendet wurde
  weekday: Weekday;
  week: number;
  dungeonRun: DungeonRunResult | undefined;  // undefined: kein Dungeon (keine Gruppe oder Wochenende)
  chest: ChestResult | undefined;
  raid: RaidDayResult | undefined;           // undefined: kein Raid-Tag
  unlockedDungeonId: string | undefined;     // Dungeon, der heute neu aufgegangen ist (undefined: keiner)
  guildKills: GuildKill[];          // erste Boss-Kills heute: erst die eigene Gilde, dann die Rivalen (leer: keine)
  heroes: HeroDayResult[];          // jeder Held des Kaders, in Kader-Reihenfolge
  seasonOver: boolean;              // true, wenn nach diesem Tag die Saison vorbei ist
}

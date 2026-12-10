// Typen für den Raid-Tag: Raid und Bosse, Taktik-Wahl, Ergebnis eines Raid-Tags, offene Beute (KONZEPT.md, Abschnitte 5.3 und 7).
// Werden über src/core/types.ts mit angeboten, damit alle Typen an einem Ort importiert werden können.

import type { BattleResult, ClassId, EnemyData, Item, TacticData } from './types';

// Ein Raid-Boss: ein oder mehrere Gegner, die zusammen kämpfen (z.B. die Sturmzwillinge).
export interface RaidBossData {
  id: string;
  name: string;
  enemies: readonly EnemyData[];
  bossTactic: TacticData;   // Boss-eigene Taktik: erst wählbar, nachdem der Raid einmal an diesem Boss gewipt ist
  lootItemLevel: number;    // Grund-Item-Level der Beute „1 aus 3“
}

// Ein Raid mit seinen Bossen in fester Reihenfolge.
export interface RaidData {
  id: string;
  name: string;
  bosses: readonly RaidBossData[];
}

// Was der Spieler vor „Tag beenden“ wählen kann. Bisher nur die Taktik für den nächsten Raid-Boss.
export interface DayChoices {
  tacticId?: string;
}

// Eine Mechanik eines Bosses, wie die Oberfläche sie zeigt: Der Name ist erst nach dem Aufdecken bekannt.
export interface RaidMechanicView {
  id: string;
  name: string | undefined;   // undefined: noch nicht aufgedeckt („???“)
}

// Der Stand des nächsten Bosses, den der Raid angreift (für den Raid-Bildschirm vor „Tag beenden“).
export interface RaidStatus {
  raidName: string;
  bossId: string;
  bossName: string;
  bossNumber: number;          // 1 = erster Boss des Raids
  bestHealthPercent: number;   // bester Versuch: so viel Leben hatte der Boss mindestens noch (100 = nie versucht)
  wipes: number;
  everKilled: boolean;
  mechanics: RaidMechanicView[];
  tactics: TacticData[];       // wählbare Taktiken, die Boss-eigene erst nach einem Wipe
}

// Ein Versuch an einem Boss.
export interface RaidAttempt {
  bossId: string;
  tacticId: string | undefined;
  battle: BattleResult;
  won: boolean;
  bossHealthPercent: number;          // 0 bei Sieg
  bestHealthPercentBefore: number;    // bester Versuch vor diesem Kampf (für „Neuer Bestwert!“)
  revealedMechanicId: string | undefined;
}

// Ein Gast-Spieler im Raid, so wie Szene und Oberfläche ihn brauchen (Gäste gehören nicht zum Kader).
export interface RaidGuestView {
  id: string;
  name: string;
  classId: ClassId;
}

// Das Ergebnis eines Raid-Tags.
export interface RaidDayResult {
  attempts: RaidAttempt[];   // leer: diese Woche liegen schon alle Bosse
  fighterIds: string[];      // alle 10 Kämpfer in Aufstellungs-Reihenfolge (eigene Helden und Gäste)
  guests: RaidGuestView[];
  benchIds: string[];        // eigene Helden ohne Platz (sie trainieren)
  xpPerHero: number;         // EP für jeden eigenen Helden im Raid
  killedBossIds: string[];   // gelegte Bosse: Für jeden wartet eine Beute „1 aus 3“
}

// Beute eines gelegten Bosses, die noch vergeben werden muss.
export interface PendingRaidLoot {
  bossId: string;
  items: Item[];
}

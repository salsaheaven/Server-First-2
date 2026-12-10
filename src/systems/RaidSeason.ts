// RaidSeason: alles, was sich eine Saison über den Raid merkt (KONZEPT.md, Abschnitte 5.3 und 7.1):
// den Fortschritt je Boss und die Beute „1 aus 3“, die nach einem Kill noch vergeben werden muss.
// Game benutzt diese Klasse, damit Game selbst kurz und übersichtlich bleibt.

import type { Random } from '../core/Random';
import type { ChestResult, PendingRaidLoot, RaidData, RaidDayResult, RaidStatus } from '../core/types';
import type { Hero } from './Hero';
import { assignItem } from './ItemAssignment';
import { getAvailableTactics, getBossMechanics, getRaidBoss, runRaidDay } from './RaidDay';
import { describeRaidLoot, rollRaidLoot, type RaidLootOffer } from './RaidLoot';
import { RaidProgress, type RaidProgressSaveData } from './RaidProgress';

// So wird der Raid einer Saison gespeichert.
export interface RaidSeasonSaveData {
  progress: RaidProgressSaveData;
  pendingLoot: PendingRaidLoot[];
  lootCount: number;   // so viele Beuten wurden schon gewürfelt (für eindeutige Item-ids)
}

export class RaidSeason {
  private readonly raid: RaidData;
  private progress: RaidProgress;
  private pendingLoot: PendingRaidLoot[];
  private lootCount: number;

  private constructor(raid: RaidData, progress: RaidProgress, pendingLoot: PendingRaidLoot[], lootCount: number) {
    this.raid = raid;
    this.progress = progress;
    this.pendingLoot = pendingLoot;
    this.lootCount = lootCount;
  }

  // Ein neuer Raid zu Saisonbeginn: kein Boss versucht, nichts aufgedeckt.
  static start(raid: RaidData): RaidSeason {
    return new RaidSeason(raid, new RaidProgress(raid.bosses.map((boss) => boss.id)), [], 0);
  }

  // Der Stand des nächsten Bosses, oder undefined, wenn diese Woche schon alle liegen.
  getStatus(): RaidStatus | undefined {
    const bossId = this.progress.getFirstAliveBossId();
    if (bossId === undefined) return undefined;
    const boss = getRaidBoss(this.raid, bossId);
    const revealed = this.progress.getRevealedMechanicIds(bossId);
    const wipes = this.progress.getWipes(bossId);
    return {
      raidName: this.raid.name,
      bossId,
      bossName: boss.name,
      bossNumber: this.raid.bosses.indexOf(boss) + 1,
      bestHealthPercent: this.progress.getBestHealthPercent(bossId),
      wipes,
      everKilled: this.progress.hasEverKilled(bossId),
      mechanics: getBossMechanics(boss).map((entry) => ({
        id: entry.id, name: revealed.includes(entry.id) ? entry.name : undefined,
      })),
      tactics: getAvailableTactics(boss, wipes),
    };
  }

  // Spielt einen Raid-Tag und würfelt für jeden gelegten Boss die Beute „1 aus 3“.
  playDay(heroes: readonly Hero[], tacticId: string | undefined, random: Random): RaidDayResult {
    const result = runRaidDay({ heroes, raid: this.raid, progress: this.progress, tacticId, random });
    for (const bossId of result.killedBossIds) {
      this.lootCount += 1;
      const boss = getRaidBoss(this.raid, bossId);
      const items = rollRaidLoot({ idPrefix: `raid-${this.lootCount}`, baseItemLevel: boss.lootItemLevel }, random);
      this.pendingLoot.push({ bossId, items });
    }
    return result;
  }

  // Wartet noch Beute darauf, vergeben zu werden?
  hasPendingLoot(): boolean {
    return this.pendingLoot.length > 0;
  }

  // Die nächste Beute „1 aus 3“ als Karten (mit bestem Empfänger), oder undefined, wenn keine wartet.
  getPendingOffers(heroes: readonly Hero[]): { bossId: string; offers: RaidLootOffer[] } | undefined {
    const next = this.pendingLoot[0];
    if (next === undefined) return undefined;
    return { bossId: next.bossId, offers: describeRaidLoot(next.items, heroes) };
  }

  // Vergibt eine Karte der nächsten Beute (Index 0–2) an den Helden mit dem größten Upgrade.
  // Die anderen Karten verfallen. Ohne wartende Beute oder mit falschem Index ist das ein Programmierfehler.
  chooseLoot(index: number, heroes: readonly Hero[]): ChestResult {
    const next = this.pendingLoot[0];
    const item = next?.items[index];
    if (next === undefined || item === undefined) {
      throw new Error(`RaidSeason: Keine Beute an Stelle ${index}.`);
    }
    this.pendingLoot.shift();
    const assignment = assignItem(heroes, item);
    return { item, recipientId: assignment.recipient?.id, upgrade: assignment.upgrade, giftedItem: assignment.giftedItem };
  }

  // Neue Woche: Gelegte Bosse stehen wieder auf.
  startNewWeek(): void {
    this.progress.startNewWeek();
  }

  // Wandelt den Raid in speicherbare Daten um.
  toSaveData(): RaidSeasonSaveData {
    return {
      progress: this.progress.toSaveData(),
      pendingLoot: this.pendingLoot.map((entry) => ({ bossId: entry.bossId, items: entry.items.map((item) => ({ ...item, extraStats: [...item.extraStats] })) })),
      lootCount: this.lootCount,
    };
  }

  // Baut den Raid aus gespeicherten Daten wieder auf.
  static fromSaveData(raid: RaidData, data: RaidSeasonSaveData): RaidSeason {
    const pending = data.pendingLoot.map((entry) => ({ bossId: entry.bossId, items: entry.items.map((item) => ({ ...item, extraStats: [...item.extraStats] })) }));
    return new RaidSeason(raid, RaidProgress.fromSaveData(data.progress), pending, data.lootCount);
  }
}

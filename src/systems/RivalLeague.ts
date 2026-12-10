// RivalLeague: die Rivalen-Gilden eines Servers (KONZEPT.md, Abschnitt 8.1).
// Die Rivalen kämpfen nicht wirklich: An jedem Raid-Tag wird ausgewürfelt, ob ein Rivale
// seinen nächsten Boss legt. Dazu merkt sich die Liga alle ersten Kills (Rivalen und Spieler),
// damit Server First und die Rangliste stimmen.

import type { Random } from '../core/Random';
import type { GuildKill, RankingEntry, RivalBossPace, RivalData } from '../core/rivalTypes';
import { PLAYER_GUILD_ID, RIVAL_BOSS_PACE, RIVAL_POOL, RIVAL_RULES } from '../data/rivals';

// So wird die Liga gespeichert und wieder geladen.
export interface RivalLeagueSaveData {
  rivalIds: string[];
  kills: GuildKill[];
}

// Rechnet die Chance eines Rivalen aus, an einem Raid-Tag seinen nächsten Boss zu legen.
// Vor startWeek ist die Chance 0. Danach wächst sie jede Woche um perWeek, höchstens bis maxChance.
// Zum Schluss vervielfacht skill die Chance und luck wird addiert; das Ergebnis liegt zwischen 0 und maxChance.
export function getRivalKillChance(rival: RivalData, pace: RivalBossPace, week: number): number {
  if (week < pace.startWeek) {
    return 0;
  }

  // Grundchance: startChance plus die vergangenen Wochen, aber nie über maxChance.
  const weeksSinceStart = week - pace.startWeek;
  const baseChance = Math.min(pace.maxChance, pace.startChance + weeksSinceStart * pace.perWeek);

  // Persönlichkeit der Gilde: skill vervielfacht, luck addiert.
  const withPersonality = baseChance * rival.skill + rival.luck;

  // Am Ende immer zwischen 0 und maxChance bleiben.
  return Math.min(pace.maxChance, Math.max(0, withPersonality));
}

export class RivalLeague {
  // Die Rivalen dieses Servers in ihrer Zieh-Reihenfolge.
  private rivals: RivalData[];

  // Alle ersten Kills in der Reihenfolge, in der sie passiert sind.
  private kills: GuildKill[];

  private constructor(rivals: RivalData[], kills: GuildKill[]) {
    this.rivals = rivals;
    this.kills = kills;
  }

  // Zieht zu Saisonbeginn die Rivalen dieses Servers aus dem Pool.
  // Jeder Rivale kommt höchstens einmal vor; die Reihenfolge ist der Zufall.
  static start(random: Random): RivalLeague {
    const remaining = [...RIVAL_POOL];
    const rivals: RivalData[] = [];

    for (let index = 0; index < RIVAL_RULES.perServer; index += 1) {
      const rival = random.pick(remaining);
      rivals.push(rival);
      remaining.splice(remaining.indexOf(rival), 1);
    }

    return new RivalLeague(rivals, []);
  }

  // Gibt die Rivalen dieses Servers in ihrer Zieh-Reihenfolge zurück.
  getRivals(): readonly RivalData[] {
    return this.rivals;
  }

  // Gibt alle ersten Kills in der Reihenfolge zurück, in der sie passiert sind.
  getKills(): readonly GuildKill[] {
    return this.kills;
  }

  // Trägt den ersten Kill der eigenen Gilde an einem Boss ein.
  // Hat die eigene Gilde diesen Boss schon gelegt, passiert nichts (undefined).
  // serverFirst ist nur true, wenn vorher noch keine Gilde diesen Boss gelegt hat.
  recordPlayerKill(bossId: string, day: number): GuildKill | undefined {
    if (this.hasKillByGuild(PLAYER_GUILD_ID, bossId)) {
      return undefined;
    }

    const kill: GuildKill = {
      guildId: PLAYER_GUILD_ID,
      bossId,
      day,
      serverFirst: !this.hasKillByBoss(bossId),
    };
    this.kills.push(kill);
    return kill;
  }

  // Lässt alle Rivalen einen Raid-Tag spielen und gibt die neuen Kills zurück.
  // Jeder Rivale versucht Boss für Boss: Schon gelegte Bosse werden übersprungen.
  // Gelingt die Chance, geht es am selben Tag mit dem nächsten Boss weiter;
  // scheitert sie (oder ist sie 0), ist dieser Rivale für heute fertig.
  playRaidDay(
    day: number,
    week: number,
    bossIds: readonly string[],
    random: Random,
  ): GuildKill[] {
    const newKills: GuildKill[] = [];

    for (const rival of this.rivals) {
      for (const [index, bossId] of bossIds.entries()) {
        // Diesen Boss hat der Rivale schon gelegt: weiter mit dem nächsten.
        if (this.hasKillByGuild(rival.id, bossId)) {
          continue;
        }

        // Fehlt ein Tempo-Eintrag, hat der Rivale für diesen Boss keine Chance.
        const pace = RIVAL_BOSS_PACE[index];
        const chance = pace === undefined ? 0 : getRivalKillChance(rival, pace, week);

        // Ohne Chance ist der Rivale für heute fertig.
        if (chance <= 0 || !random.chance(chance)) {
          break;
        }

        const kill: GuildKill = {
          guildId: rival.id,
          bossId,
          day,
          serverFirst: !this.hasKillByBoss(bossId),
        };
        this.kills.push(kill);
        newKills.push(kill);
      }
    }

    return newKills;
  }

  // Baut die Rangliste: Spieler und alle Rivalen.
  // Mehr gelegte Bosse stehen oben, bei Gleichstand der frühere letzte Kill,
  // dann die eigene Gilde vor den Rivalen (Rivalen in ihrer Zieh-Reihenfolge).
  getRanking(playerName: string): RankingEntry[] {
    const entries: RankingEntry[] = [
      this.createRankingEntry(PLAYER_GUILD_ID, playerName, true),
    ];
    for (const rival of this.rivals) {
      entries.push(this.createRankingEntry(rival.id, rival.name, false));
    }

    // Die Zieh-Reihenfolge der Rivalen als letzter Tie-Breaker.
    const rivalOrder = new Map(this.rivals.map((rival, index) => [rival.id, index]));

    entries.sort((a, b) => {
      // 1. Mehr gelegte Bosse zuerst.
      if (a.bossesKilled !== b.bossesKilled) {
        return b.bossesKilled - a.bossesKilled;
      }

      // 2. Früherer letzter Kill zuerst; ohne Kill ganz nach hinten.
      const aDay = a.lastKillDay ?? Number.POSITIVE_INFINITY;
      const bDay = b.lastKillDay ?? Number.POSITIVE_INFINITY;
      if (aDay !== bDay) {
        return aDay - bDay;
      }

      // 3. Die eigene Gilde vor den Rivalen.
      if (a.isPlayer !== b.isPlayer) {
        return a.isPlayer ? -1 : 1;
      }

      // 4. Rivalen in ihrer Zieh-Reihenfolge.
      return (rivalOrder.get(a.guildId) ?? 0) - (rivalOrder.get(b.guildId) ?? 0);
    });

    return entries;
  }

  // Wandelt die Liga in speicherbare Daten um.
  toSaveData(): RivalLeagueSaveData {
    return {
      rivalIds: this.rivals.map((rival) => rival.id),
      kills: this.kills.map((kill) => ({ ...kill })),
    };
  }

  // Baut die Liga aus gespeicherten Daten wieder auf.
  // Die Rivalen werden über ihre id aus dem Pool geholt.
  static fromSaveData(data: RivalLeagueSaveData): RivalLeague {
    const rivals = data.rivalIds.map((id) => {
      const rival = RIVAL_POOL.find((entry) => entry.id === id);
      if (rival === undefined) {
        throw new Error(`Unbekannte Rivalen-Gilde: ${id}.`);
      }
      return rival;
    });

    return new RivalLeague(rivals, data.kills.map((kill) => ({ ...kill })));
  }

  // Sagt, ob eine Gilde diesen Boss schon gelegt hat.
  private hasKillByGuild(guildId: string, bossId: string): boolean {
    return this.kills.some((kill) => kill.guildId === guildId && kill.bossId === bossId);
  }

  // Sagt, ob irgendeine Gilde diesen Boss schon gelegt hat (für Server First).
  private hasKillByBoss(bossId: string): boolean {
    return this.kills.some((kill) => kill.bossId === bossId);
  }

  // Baut eine Zeile der Rangliste aus den Kills einer Gilde.
  private createRankingEntry(guildId: string, name: string, isPlayer: boolean): RankingEntry {
    const kills = this.kills.filter((kill) => kill.guildId === guildId);

    // Verschiedene Bosse zählen; ein Boss zählt nur einmal.
    const bossIds = new Set(kills.map((kill) => kill.bossId));

    // Der letzte neue Kill ist der mit dem größten Tag.
    let lastKillDay: number | undefined;
    for (const kill of kills) {
      if (lastKillDay === undefined || kill.day > lastKillDay) {
        lastKillDay = kill.day;
      }
    }

    return {
      guildId,
      name,
      isPlayer,
      bossesKilled: bossIds.size,
      lastKillDay,
    };
  }
}

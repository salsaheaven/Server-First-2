// Ansichten für die Rivalen (KONZEPT.md, Abschnitt 8.1): Rangliste und Kill-Ticker als einfache Anzeige-Daten.

import type { GuildKill, RankingEntry } from '../core/rivalTypes';
import { WOLKENZITADELLE } from '../data/raids';
import { TEXTS } from '../data/texts';
import { fillText, getRaidBossName } from './views';

// Eine Zeile der Rangliste.
export interface RankingView {
  guildId: string;
  place: number;        // 1 = vorn
  name: string;
  isPlayer: boolean;
  progress: string;     // z.B. „1 von 2 Bossen“
}

// Eine Zeile im Kill-Ticker.
export interface KillLineView {
  text: string;         // z.B. „Eisenfaust hat Die Sturmzwillinge gelegt!“
  isPlayer: boolean;
  serverFirst: boolean;
}

// Baut die Rangliste in ihrer Reihenfolge (Game.getRanking liefert sie schon sortiert).
export function toRankingViews(entries: readonly RankingEntry[]): RankingView[] {
  const max = WOLKENZITADELLE.bosses.length;
  return entries.map((entry, index) => ({
    guildId: entry.guildId,
    place: index + 1,
    name: entry.name,
    isPlayer: entry.isPlayer,
    progress: fillText(TEXTS.rivals.progress, { count: entry.bossesKilled, max }),
  }));
}

// Baut die Ticker-Zeilen zu Kills. Die Gilden-Namen kommen aus der Rangliste (dort stehen alle Gilden).
export function toKillLines(kills: readonly GuildKill[], ranking: readonly RankingEntry[]): KillLineView[] {
  return kills.map((kill) => {
    const guild = ranking.find((entry) => entry.guildId === kill.guildId);
    return {
      text: fillText(TEXTS.rivals.kill, { guild: guild?.name ?? kill.guildId, boss: getRaidBossName(kill.bossId) }),
      isPlayer: guild?.isPlayer === true,
      serverFirst: kill.serverFirst,
    };
  });
}

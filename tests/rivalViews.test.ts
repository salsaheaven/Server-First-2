// Tests für die Ansichten der Rivalen (Rangliste und Kill-Ticker).
import { describe, expect, it } from 'vitest';
import type { RankingEntry } from '../src/core/rivalTypes';
import { PLAYER_GUILD_ID } from '../src/data/rivals';
import { toKillLines, toRankingViews } from '../src/ui/rivalViews';

const RANKING: RankingEntry[] = [
  { guildId: 'eisenfaust', name: 'Eisenfaust', isPlayer: false, bossesKilled: 2, lastKillDay: 20 },
  { guildId: PLAYER_GUILD_ID, name: 'Deine Gilde', isPlayer: true, bossesKilled: 1, lastKillDay: 13 },
  { guildId: 'mondlicht', name: 'Mondlicht', isPlayer: false, bossesKilled: 0, lastKillDay: undefined },
];

describe('toRankingViews', () => {
  it('nummeriert die Plätze und zeigt den Fortschritt', () => {
    expect(toRankingViews(RANKING)).toEqual([
      { guildId: 'eisenfaust', place: 1, name: 'Eisenfaust', isPlayer: false, progress: '2 von 2 Bossen' },
      { guildId: PLAYER_GUILD_ID, place: 2, name: 'Deine Gilde', isPlayer: true, progress: '1 von 2 Bossen' },
      { guildId: 'mondlicht', place: 3, name: 'Mondlicht', isPlayer: false, progress: '0 von 2 Bossen' },
    ]);
  });
});

describe('toKillLines', () => {
  it('schreibt Gilde und Boss in den Satz und merkt Server First und die eigene Gilde', () => {
    const lines = toKillLines(
      [
        { guildId: PLAYER_GUILD_ID, bossId: 'sturmzwillinge', day: 13, serverFirst: true },
        { guildId: 'eisenfaust', bossId: 'sturmzwillinge', day: 13, serverFirst: false },
      ],
      RANKING,
    );
    expect(lines).toEqual([
      { text: 'Deine Gilde hat Die Sturmzwillinge gelegt!', isPlayer: true, serverFirst: true },
      { text: 'Eisenfaust hat Die Sturmzwillinge gelegt!', isPlayer: false, serverFirst: false },
    ]);
  });
});

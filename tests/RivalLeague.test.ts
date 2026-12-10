// Tests für Ticket #96: die Rivalen-Gilden (KONZEPT.md, Abschnitt 8.1).
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { RivalData } from '../src/core/rivalTypes';
import { PLAYER_GUILD_ID, RIVAL_POOL, RIVAL_RULES } from '../src/data/rivals';
import { RivalLeague, getRivalKillChance } from '../src/systems/RivalLeague';

const BOSS_IDS = ['zwillinge', 'nebelmotte'];

// Ein Zufall, bei dem chance() immer dasselbe liefert (für genaue Abläufe).
class FixedRandom extends Random {
  private readonly answer: boolean;
  constructor(answer: boolean) {
    super(1);
    this.answer = answer;
  }
  override chance(): boolean {
    return this.answer;
  }
}

const NORMAL: RivalData = { id: 'x', name: 'X', skill: 1, luck: 0 };
const PACE = { startWeek: 2, startChance: 0.15, perWeek: 0.3, maxChance: 0.9 };

describe('getRivalKillChance', () => {
  it('ist vor startWeek 0 und steigt danach jede Woche um perWeek', () => {
    expect(getRivalKillChance(NORMAL, PACE, 1)).toBe(0);
    expect(getRivalKillChance(NORMAL, PACE, 2)).toBeCloseTo(0.15);
    expect(getRivalKillChance(NORMAL, PACE, 3)).toBeCloseTo(0.45);
    expect(getRivalKillChance(NORMAL, PACE, 4)).toBeCloseTo(0.75);
  });

  it('wird nie größer als maxChance und nie kleiner als 0', () => {
    expect(getRivalKillChance(NORMAL, PACE, 6)).toBeCloseTo(0.9);
    expect(getRivalKillChance({ ...NORMAL, skill: 2 }, PACE, 4)).toBeCloseTo(0.9);
    expect(getRivalKillChance({ ...NORMAL, luck: -0.5 }, PACE, 2)).toBe(0);
  });

  it('skill vervielfacht, luck addiert (nur ab startWeek)', () => {
    expect(getRivalKillChance({ ...NORMAL, skill: 1.2 }, PACE, 3)).toBeCloseTo(0.54);
    expect(getRivalKillChance({ ...NORMAL, luck: 0.1 }, PACE, 3)).toBeCloseTo(0.55);
    expect(getRivalKillChance({ ...NORMAL, luck: 0.1 }, PACE, 1)).toBe(0);
  });
});

describe('RivalLeague.start', () => {
  it('zieht RIVAL_RULES.perServer verschiedene Rivalen aus dem Pool', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const rivals = RivalLeague.start(new Random(seed)).getRivals();
      expect(rivals).toHaveLength(RIVAL_RULES.perServer);
      expect(new Set(rivals.map((rival) => rival.id)).size).toBe(RIVAL_RULES.perServer);
      for (const rival of rivals) expect(RIVAL_POOL).toContainEqual(rival);
    }
  });

  it('ist mit gleichem Startwert gleich und mischt über viele Startwerte', () => {
    const ids = (seed: number) => RivalLeague.start(new Random(seed)).getRivals().map((rival) => rival.id);
    expect(ids(5)).toEqual(ids(5));
    const seen = new Set<string>();
    for (let seed = 1; seed <= 30; seed += 1) for (const id of ids(seed)) seen.add(id);
    expect(seen.size).toBe(RIVAL_POOL.length);
  });

  it('beginnt ohne Kills', () => {
    expect(RivalLeague.start(new Random(1)).getKills()).toEqual([]);
  });
});

describe('RivalLeague.recordPlayerKill', () => {
  it('der erste Kill eines Bosses ist Server First, ein zweiter Kill zählt nicht', () => {
    const league = RivalLeague.start(new Random(1));
    expect(league.recordPlayerKill('zwillinge', 13)).toEqual({ guildId: PLAYER_GUILD_ID, bossId: 'zwillinge', day: 13, serverFirst: true });
    expect(league.recordPlayerKill('zwillinge', 14)).toBeUndefined();
    expect(league.getKills()).toHaveLength(1);
  });

  it('nach einem Rivalen ist es kein Server First mehr', () => {
    const league = RivalLeague.start(new Random(1));
    league.playRaidDay(13, 2, BOSS_IDS, new FixedRandom(true));
    expect(league.recordPlayerKill('zwillinge', 14)?.serverFirst).toBe(false);
  });
});

describe('RivalLeague.playRaidDay', () => {
  it('ohne Glück legt niemand etwas', () => {
    const league = RivalLeague.start(new Random(2));
    expect(league.playRaidDay(20, 3, BOSS_IDS, new FixedRandom(false))).toEqual([]);
    expect(league.getKills()).toEqual([]);
  });

  it('in Woche 1 hat noch niemand eine Chance', () => {
    const league = RivalLeague.start(new Random(2));
    expect(league.playRaidDay(6, 1, BOSS_IDS, new FixedRandom(true))).toEqual([]);
  });

  it('jeder Rivale versucht in Reihenfolge seinen nächsten Boss; nur der erste ist Server First', () => {
    const league = RivalLeague.start(new Random(3));
    const rivals = league.getRivals();
    // Woche 2: nur der erste Boss hat eine Chance (der zweite startet in Woche 3).
    const kills = league.playRaidDay(13, 2, BOSS_IDS, new FixedRandom(true));
    expect(kills.map((kill) => kill.guildId)).toEqual(rivals.map((rival) => rival.id));
    expect(kills.every((kill) => kill.bossId === 'zwillinge' && kill.day === 13)).toBe(true);
    expect(kills.map((kill) => kill.serverFirst)).toEqual([true, false, false, false]);
  });

  it('nach einem Kill geht es am selben Tag mit dem nächsten Boss weiter, gelegte Bosse zählen nur einmal', () => {
    const league = RivalLeague.start(new Random(4));
    const kills = league.playRaidDay(20, 3, BOSS_IDS, new FixedRandom(true));
    expect(kills).toHaveLength(RIVAL_RULES.perServer * BOSS_IDS.length);
    expect(league.playRaidDay(21, 3, BOSS_IDS, new FixedRandom(true))).toEqual([]);
    expect(league.getKills()).toHaveLength(RIVAL_RULES.perServer * BOSS_IDS.length);
  });

  it('ein Spieler-Kill vorher nimmt den Rivalen das Server First', () => {
    const league = RivalLeague.start(new Random(5));
    league.recordPlayerKill('zwillinge', 13);
    const kills = league.playRaidDay(13, 2, BOSS_IDS, new FixedRandom(true));
    expect(kills.some((kill) => kill.serverFirst)).toBe(false);
  });
});

describe('RivalLeague.getRanking', () => {
  it('mehr Bosse vor weniger, bei Gleichstand der frühere letzte Kill, dann die eigene Gilde', () => {
    const league = RivalLeague.start(new Random(6));
    const [first, second] = league.getRivals();
    if (first === undefined || second === undefined) throw new Error('Rivalen fehlen');
    league.playRaidDay(13, 2, BOSS_IDS, new FixedRandom(true));   // alle Rivalen: Boss 1 an Tag 13
    league.recordPlayerKill('zwillinge', 13);                       // Spieler: auch Tag 13
    const ranking = league.getRanking('Meine Gilde');
    expect(ranking).toHaveLength(RIVAL_RULES.perServer + 1);
    expect(ranking[0]).toEqual({ guildId: PLAYER_GUILD_ID, name: 'Meine Gilde', isPlayer: true, bossesKilled: 1, lastKillDay: 13 });
    expect(ranking.slice(1).map((entry) => entry.guildId)).toEqual(league.getRivals().map((rival) => rival.id));
  });

  it('ohne Kills stehen alle mit 0 da, die eigene Gilde zuerst', () => {
    const ranking = RivalLeague.start(new Random(7)).getRanking('Meine Gilde');
    expect(ranking.map((entry) => entry.bossesKilled)).toEqual([0, 0, 0, 0, 0]);
    expect(ranking[0]?.isPlayer).toBe(true);
    expect(ranking[0]?.lastKillDay).toBeUndefined();
  });

  it('wer mehr Bosse hat, steht oben', () => {
    const league = RivalLeague.start(new Random(8));
    league.recordPlayerKill('zwillinge', 13);
    league.recordPlayerKill('nebelmotte', 20);
    league.playRaidDay(20, 2, BOSS_IDS, new FixedRandom(true));
    const ranking = league.getRanking('Meine Gilde');
    expect(ranking[0]?.isPlayer).toBe(true);
    expect(ranking[0]?.bossesKilled).toBe(2);
    expect(ranking[1]?.bossesKilled).toBe(1);
  });
});

describe('RivalLeague speichern', () => {
  it('Speichern und Laden ergibt dieselbe Liga', () => {
    const league = RivalLeague.start(new Random(9));
    league.playRaidDay(13, 2, BOSS_IDS, new FixedRandom(true));
    league.recordPlayerKill('nebelmotte', 14);
    const copy = RivalLeague.fromSaveData(JSON.parse(JSON.stringify(league.toSaveData())));
    expect(copy.getRivals()).toEqual(league.getRivals());
    expect(copy.getKills()).toEqual(league.getKills());
    expect(copy.getRanking('A')).toEqual(league.getRanking('A'));
  });
});

// Tests für die Rivalen im Spiel (Game, KONZEPT.md Abschnitt 8.1).
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import { PLAYER_GUILD_ID, RIVAL_RULES } from '../src/data/rivals';

// Beendet Tage bis zum angegebenen Tag (exklusive) und sammelt die Berichte. Raid-Beute wird vergeben.
function playUntilDay(game: Game, day: number): ReturnType<Game['endDay']>[] {
  const reports = [];
  while (game.getDay() < day) {
    reports.push(game.endDay());
    while (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
  }
  return reports;
}

describe('Rivalen im Spiel', () => {
  it('zu Saisonbeginn steht die eigene Gilde mit den Rivalen und ohne Kills in der Rangliste', () => {
    const ranking = Game.newSeason(1).getRanking('Meine Gilde');
    expect(ranking).toHaveLength(RIVAL_RULES.perServer + 1);
    expect(ranking[0]).toMatchObject({ guildId: PLAYER_GUILD_ID, name: 'Meine Gilde', bossesKilled: 0 });
    expect(Game.newSeason(1).getGuildKills()).toEqual([]);
  });

  it('an Dungeon-Tagen gibt es keine Gilden-Kills im Bericht', () => {
    const game = Game.newSeason(2);
    for (const report of playUntilDay(game, 6)) expect(report.guildKills).toEqual([]);
  });

  it('über die Saison legen die Rivalen Bosse; jeder Kill steht genau einmal im Bericht seines Tages', () => {
    const game = Game.newSeason(3);
    const reports = playUntilDay(game, 43);
    const reported = reports.flatMap((report) => report.guildKills);
    expect(reported).toEqual(game.getGuildKills());
    expect(reported.some((kill) => kill.guildId !== PLAYER_GUILD_ID)).toBe(true);
    for (const report of reports) {
      for (const kill of report.guildKills) expect(kill.day).toBe(report.day);
      if (report.raid === undefined) expect(report.guildKills).toEqual([]);
    }
  });

  it('ein eigener Raid-Kill steht als Gilden-Kill der eigenen Gilde im Bericht, aber nur beim ersten Mal', () => {
    const game = Game.newSeason(4);
    const reports = playUntilDay(game, 43);
    const ownKills = reports.flatMap((report) => report.guildKills).filter((kill) => kill.guildId === PLAYER_GUILD_ID);
    const killedBosses = new Set(reports.flatMap((report) => report.raid?.killedBossIds ?? []));
    expect(ownKills.map((kill) => kill.bossId).sort()).toEqual([...killedBosses].sort());
    for (const kill of ownKills) {
      const report = reports.find((entry) => entry.day === kill.day);
      expect(report?.raid?.killedBossIds).toContain(kill.bossId);
    }
  });

  it('pro Boss gibt es höchstens ein Server First', () => {
    const game = Game.newSeason(5);
    playUntilDay(game, 43);
    const firsts = game.getGuildKills().filter((kill) => kill.serverFirst).map((kill) => kill.bossId);
    expect(new Set(firsts).size).toBe(firsts.length);
  });

  it('Speichern und Laden behält die Liga, danach geht es gleich weiter', () => {
    const game = Game.newSeason(6);
    playUntilDay(game, 15);
    const copy = Game.fromSaveData(JSON.parse(JSON.stringify(game.toSaveData())) as GameSaveData);
    expect(copy.getRanking('A')).toEqual(game.getRanking('A'));
    expect(playUntilDay(copy, 29)).toEqual(playUntilDay(game, 29));
  });
});

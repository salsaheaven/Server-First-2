// Tests für die Bewerber im Spiel (Game, KONZEPT.md Abschnitt 3.3).
import { describe, expect, it } from 'vitest';
import { Game, type GameSaveData } from '../src/core/Game';
import { APPLICANT_RULES } from '../src/data/applicants';
import { START_GROUP } from '../src/data/startGroup';

// Beendet Tage, bis der angegebene Tag dran ist. Wartende Raid-Beute wird dabei vergeben.
function playUntilDay(game: Game, day: number): void {
  while (game.getDay() < day) {
    while (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
    game.endDay();
  }
  while (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
}

describe('Bewerber im Spiel', () => {
  it('zu Saisonbeginn warten 3 Bewerber auf Level 1 ohne Ausrüstung', () => {
    const game = Game.newSeason(1);
    const applicants = game.getApplicants();
    expect(applicants).toHaveLength(APPLICANT_RULES.perWeek);
    expect(applicants.map((applicant) => applicant.id)).toEqual(['bewerber-1', 'bewerber-2', 'bewerber-3']);
    for (const applicant of applicants) {
      expect(applicant.level).toBe(1);
      expect(applicant.itemLevel).toBe(0);
      expect(START_GROUP.map((entry) => entry.name)).not.toContain(applicant.name);
    }
  });

  it('aufnehmen hängt den Helden hinten an den Kader und nimmt den Bewerber aus der Liste', () => {
    const game = Game.newSeason(1);
    const [first] = game.getApplicants();
    if (first === undefined) throw new Error('kein Bewerber');
    game.hireApplicant(first.id);
    const heroes = game.getHeroes();
    expect(heroes).toHaveLength(START_GROUP.length + 1);
    const hired = heroes[heroes.length - 1];
    expect(hired?.id).toBe(first.id);
    expect(hired?.name).toBe(first.name);
    expect(hired?.classId).toBe(first.classId);
    expect(game.getApplicants().map((applicant) => applicant.id)).not.toContain(first.id);
    expect(() => game.hireApplicant(first.id)).toThrow();
  });

  it('der Kader wächst höchstens auf APPLICANT_RULES.maxRoster', () => {
    const game = Game.newSeason(2);
    expect(game.isRosterFull()).toBe(false);
    for (let week = 0; week < 6 && !game.isRosterFull(); week += 1) {
      playUntilDay(game, 1 + week * 7);
      for (const applicant of game.getApplicants()) {
        if (!game.isRosterFull()) game.hireApplicant(applicant.id);
      }
    }
    expect(game.getHeroes()).toHaveLength(APPLICANT_RULES.maxRoster);
    expect(game.isRosterFull()).toBe(true);
    const waiting = game.getApplicants()[0];
    if (waiting !== undefined) expect(() => game.hireApplicant(waiting.id)).toThrow();
  });

  it('am Montag kommen neue Bewerber, die alten sind weg', () => {
    const game = Game.newSeason(3);
    const oldIds = game.getApplicants().map((applicant) => applicant.id);
    playUntilDay(game, 7);
    expect(game.getApplicants().map((applicant) => applicant.id)).toEqual(oldIds);
    playUntilDay(game, 8);
    const fresh = game.getApplicants();
    expect(fresh.map((applicant) => applicant.id)).toEqual(['bewerber-4', 'bewerber-5', 'bewerber-6']);
  });

  it('neue Bewerber starten unter dem schwächsten Helden und tragen keinen Namen aus dem Kader', () => {
    const game = Game.newSeason(4);
    game.setGroup({ heroIds: START_GROUP.map((entry) => entry.id), dungeonId: 'moosgrotte' });
    const [first] = game.getApplicants();
    if (first === undefined) throw new Error('kein Bewerber');
    game.hireApplicant(first.id);
    playUntilDay(game, 8);
    const heroes = game.getHeroes();
    const lowestLevel = Math.min(...heroes.map((hero) => hero.getLevel()));
    const names = heroes.map((hero) => hero.name);
    for (const applicant of game.getApplicants()) {
      expect(applicant.level).toBe(Math.max(1, lowestLevel - APPLICANT_RULES.levelsBelowWeakest));
      expect(names).not.toContain(applicant.name);
    }
  });

  it('Speichern und Laden behält Bewerber und Zähler', () => {
    const game = Game.newSeason(6);
    const [first] = game.getApplicants();
    if (first === undefined) throw new Error('kein Bewerber');
    game.hireApplicant(first.id);
    const data: GameSaveData = JSON.parse(JSON.stringify(game.toSaveData()));
    const copy = Game.fromSaveData(data);
    expect(copy.getApplicants()).toEqual(game.getApplicants());
    expect(copy.getHeroes().map((hero) => hero.id)).toEqual(game.getHeroes().map((hero) => hero.id));
    playUntilDay(game, 8);
    playUntilDay(copy, 8);
    expect(copy.getApplicants()).toEqual(game.getApplicants());
  });
});

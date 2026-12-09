// Tests für Ticket #10: der Kalender einer Saison.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { RAID_DAYS, SEASON_RULES, WEEKDAYS } from '../src/data/season';
import { getWeek, getWeekday, isRaidDay, isSeasonOver } from '../src/systems/Calendar';

describe('Daten', () => {
  it('haben 7 Wochentage, Raid am Wochenende und 6 Wochen', () => {
    expect(WEEKDAYS.length).toBe(7);
    expect(RAID_DAYS).toEqual(['saturday', 'sunday']);
    expect(SEASON_RULES.weeks).toBe(6);
  });
});

describe('getWeekday', () => {
  it('Tag 1 ist ein Montag, Tag 7 ein Sonntag', () => {
    expect(getWeekday(1)).toBe('monday');
    expect(getWeekday(5)).toBe('friday');
    expect(getWeekday(6)).toBe('saturday');
    expect(getWeekday(7)).toBe('sunday');
  });

  it('beginnt jede Woche wieder mit Montag', () => {
    expect(getWeekday(8)).toBe('monday');
    expect(getWeekday(14)).toBe('sunday');
    expect(getWeekday(36)).toBe('monday');
    expect(getWeekday(42)).toBe('sunday');
  });

  it('folgt der Reihenfolge aus WEEKDAYS', () => {
    for (let day = 1; day <= 21; day++) {
      expect(getWeekday(day)).toBe(WEEKDAYS[(day - 1) % 7]);
    }
  });
});

describe('getWeek', () => {
  it('zählt die Wochen ab 1', () => {
    expect(getWeek(1)).toBe(1);
    expect(getWeek(7)).toBe(1);
    expect(getWeek(8)).toBe(2);
    expect(getWeek(14)).toBe(2);
    expect(getWeek(15)).toBe(3);
    expect(getWeek(42)).toBe(6);
  });
});

describe('isRaidDay', () => {
  it('ist nur am Samstag und Sonntag wahr', () => {
    const raidDays: number[] = [];
    for (let day = 1; day <= 14; day++) {
      if (isRaidDay(day)) raidDays.push(day);
    }
    expect(raidDays).toEqual([6, 7, 13, 14]);
  });
});

describe('isSeasonOver', () => {
  it('ist erst nach dem letzten Tag der Saison wahr', () => {
    expect(isSeasonOver(1)).toBe(false);
    expect(isSeasonOver(42)).toBe(false);
    expect(isSeasonOver(43)).toBe(true);
    expect(isSeasonOver(100)).toBe(true);
  });
});

describe('ungültige Tage', () => {
  it('werfen einen Fehler bei 0, negativen und krummen Zahlen', () => {
    for (const day of [0, -3, 1.5]) {
      expect(() => getWeekday(day)).toThrow();
      expect(() => getWeek(day)).toThrow();
      expect(() => isRaidDay(day)).toThrow();
      expect(() => isSeasonOver(day)).toThrow();
    }
  });
});

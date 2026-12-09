// Tests für Ticket #22: der Raid-Fortschritt einer Saison.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { RaidProgress } from '../src/systems/RaidProgress';

const BOSSES = ['zwillinge', 'nebelmotte', 'brumm'];
const TWIN_MECHANICS = ['doppelzauber', 'sturmbund'];

describe('RaidProgress: Start', () => {
  it('alle Bosse starten bei 100 %, ohne Wipes, nicht gelegt, nichts aufgedeckt', () => {
    const raid = new RaidProgress(BOSSES);
    for (const boss of BOSSES) {
      expect(raid.getBestHealthPercent(boss)).toBe(100);
      expect(raid.getWipes(boss)).toBe(0);
      expect(raid.isKilledThisWeek(boss)).toBe(false);
      expect(raid.hasEverKilled(boss)).toBe(false);
      expect(raid.getRevealedMechanicIds(boss)).toEqual([]);
    }
    expect(raid.getFirstAliveBossId()).toBe('zwillinge');
  });

  it('wirft bei einem unbekannten Boss einen Fehler', () => {
    const raid = new RaidProgress(BOSSES);
    expect(() => raid.getBestHealthPercent('drache')).toThrow();
    expect(() => raid.recordAttempt('drache', false, 50, [])).toThrow();
  });
});

describe('RaidProgress.recordAttempt: Wipe', () => {
  it('merkt sich den besten Versuch und zählt Wipes', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 60, TWIN_MECHANICS);
    expect(raid.getBestHealthPercent('zwillinge')).toBe(60);
    raid.recordAttempt('zwillinge', false, 75, TWIN_MECHANICS);
    expect(raid.getBestHealthPercent('zwillinge')).toBe(60);
    raid.recordAttempt('zwillinge', false, 12, TWIN_MECHANICS);
    expect(raid.getBestHealthPercent('zwillinge')).toBe(12);
    expect(raid.getWipes('zwillinge')).toBe(3);
    expect(raid.isKilledThisWeek('zwillinge')).toBe(false);
    expect(raid.getWipes('nebelmotte')).toBe(0);
  });

  it('deckt je Wipe die nächste Mechanik auf, danach keine mehr', () => {
    const raid = new RaidProgress(BOSSES);
    expect(raid.recordAttempt('zwillinge', false, 80, TWIN_MECHANICS)).toBe('doppelzauber');
    expect(raid.getRevealedMechanicIds('zwillinge')).toEqual(['doppelzauber']);
    expect(raid.recordAttempt('zwillinge', false, 70, TWIN_MECHANICS)).toBe('sturmbund');
    expect(raid.recordAttempt('zwillinge', false, 65, TWIN_MECHANICS)).toBeUndefined();
    expect(raid.getRevealedMechanicIds('zwillinge')).toEqual(['doppelzauber', 'sturmbund']);
  });

  it('gibt eine Kopie der aufgedeckten Mechaniken heraus', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 80, TWIN_MECHANICS);
    raid.getRevealedMechanicIds('zwillinge').push('geschummelt');
    expect(raid.getRevealedMechanicIds('zwillinge')).toEqual(['doppelzauber']);
  });
});

describe('RaidProgress.recordAttempt: Sieg', () => {
  it('legt den Boss für diese Woche, Bestwert 0, nichts wird aufgedeckt', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 30, TWIN_MECHANICS);
    expect(raid.recordAttempt('zwillinge', true, 0, TWIN_MECHANICS)).toBeUndefined();
    expect(raid.isKilledThisWeek('zwillinge')).toBe(true);
    expect(raid.hasEverKilled('zwillinge')).toBe(true);
    expect(raid.getBestHealthPercent('zwillinge')).toBe(0);
    expect(raid.getRevealedMechanicIds('zwillinge')).toEqual(['doppelzauber']);
    expect(raid.getFirstAliveBossId()).toBe('nebelmotte');
  });

  it('liefert undefined, wenn diese Woche alle Bosse liegen', () => {
    const raid = new RaidProgress(['zwillinge']);
    raid.recordAttempt('zwillinge', true, 0, TWIN_MECHANICS);
    expect(raid.getFirstAliveBossId()).toBeUndefined();
  });
});

describe('RaidProgress.startNewWeek', () => {
  it('belebt gelegte Bosse wieder, alles andere bleibt', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 40, TWIN_MECHANICS);
    raid.recordAttempt('zwillinge', true, 0, TWIN_MECHANICS);
    raid.startNewWeek();
    expect(raid.isKilledThisWeek('zwillinge')).toBe(false);
    expect(raid.hasEverKilled('zwillinge')).toBe(true);
    expect(raid.getBestHealthPercent('zwillinge')).toBe(0);
    expect(raid.getWipes('zwillinge')).toBe(1);
    expect(raid.getRevealedMechanicIds('zwillinge')).toEqual(['doppelzauber']);
    expect(raid.getFirstAliveBossId()).toBe('zwillinge');
  });
});

describe('Speichern und Laden', () => {
  it('speichert alle Bosse in Raid-Reihenfolge als einfache Daten', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 40, TWIN_MECHANICS);
    raid.recordAttempt('zwillinge', true, 0, TWIN_MECHANICS);
    raid.recordAttempt('nebelmotte', false, 90, ['laterne']);
    expect(raid.toSaveData()).toEqual({
      bosses: [
        { bossId: 'zwillinge', bestHealthPercent: 0, wipes: 1, killedThisWeek: true, everKilled: true, revealedMechanicIds: ['doppelzauber'] },
        { bossId: 'nebelmotte', bestHealthPercent: 90, wipes: 1, killedThisWeek: false, everKilled: false, revealedMechanicIds: ['laterne'] },
        { bossId: 'brumm', bestHealthPercent: 100, wipes: 0, killedThisWeek: false, everKilled: false, revealedMechanicIds: [] },
      ],
    });
  });

  it('stellt den Fortschritt genau wieder her', () => {
    const raid = new RaidProgress(BOSSES);
    raid.recordAttempt('zwillinge', false, 40, TWIN_MECHANICS);
    const copy = RaidProgress.fromSaveData(JSON.parse(JSON.stringify(raid.toSaveData())) as ReturnType<RaidProgress['toSaveData']>);
    expect(copy.toSaveData()).toEqual(raid.toSaveData());
    expect(copy.recordAttempt('zwillinge', false, 30, TWIN_MECHANICS)).toBe('sturmbund');
  });
});

// Tests für Ticket #9: die Startgruppe der ersten Saison.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { START_GROUP } from '../src/data/startGroup';
import { createStartGroup } from '../src/systems/StartGroup';

describe('START_GROUP', () => {
  it('enthält die 5 Helden aus dem Konzept in der richtigen Reihenfolge', () => {
    expect(START_GROUP).toEqual([
      { id: 'kaffeetank', name: 'Kaffeetank', classId: 'guardian', rarity: 'green' },
      { id: 'omagerda', name: 'OmaGerda', classId: 'priestess', rarity: 'green' },
      { id: 'xxschattenxx', name: 'xXSchattenXx', classId: 'rogue', rarity: 'green' },
      { id: 'messerjoe', name: 'Messerjoe', classId: 'rogue', rarity: 'green' },
      { id: 'funkelfee', name: 'Funkelfee', classId: 'mage', rarity: 'green' },
    ]);
  });
});

describe('createStartGroup', () => {
  it('baut 5 Helden mit den Daten aus START_GROUP', () => {
    const heroes = createStartGroup();
    expect(heroes.map((hero) => hero.id)).toEqual(START_GROUP.map((entry) => entry.id));
    expect(heroes.map((hero) => hero.name)).toEqual(START_GROUP.map((entry) => entry.name));
    expect(heroes.map((hero) => hero.classId)).toEqual(START_GROUP.map((entry) => entry.classId));
    expect(heroes.map((hero) => hero.rarity)).toEqual(START_GROUP.map((entry) => entry.rarity));
  });

  it('alle starten auf Level 1 ohne EP und ohne Ausrüstung', () => {
    for (const hero of createStartGroup()) {
      expect(hero.getLevel()).toBe(1);
      expect(hero.getXp()).toBe(0);
      expect(hero.getEquipped('weapon')).toBeUndefined();
      expect(hero.getEquipped('armor')).toBeUndefined();
      expect(hero.getEquipped('trinket')).toBeUndefined();
    }
  });

  it('ist eine richtige Gruppe: 1 Tank, 1 Heiler, 3 Schaden, Konter Unterbrechen und Fluch lösen', () => {
    const heroes = createStartGroup();
    const roles = heroes.map((hero) => hero.getClass().role);
    expect(roles.filter((role) => role === 'tank').length).toBe(1);
    expect(roles.filter((role) => role === 'healer').length).toBe(1);
    expect(roles.filter((role) => role === 'damage').length).toBe(3);
    const counters = new Set(heroes.map((hero) => hero.getClass().counter));
    expect([...counters].sort()).toEqual(['cleanse', 'interrupt']);
  });

  it('liefert bei jedem Aufruf neue Helden', () => {
    const first = createStartGroup();
    const second = createStartGroup();
    first[0]?.addXp(1000);
    expect(second[0]?.getLevel()).toBe(1);
    expect(first[0]).not.toBe(second[0]);
  });
});

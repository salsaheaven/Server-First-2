// Tests für Ticket #35: die Raid-Aufstellung mit Gast-Spielern.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import type { ClassId, Item } from '../src/core/types';
import { RAID_GUESTS, RAID_ROLES } from '../src/data/raids';
import { Hero } from '../src/systems/Hero';
import { createStartGroup } from '../src/systems/StartGroup';
import { buildRaidLineup } from '../src/systems/RaidLineup';

// Baut einen Helden auf einem Level mit 3 Items eines Item-Levels (0 = ohne Items).
function makeHero(id: string, classId: ClassId, level = 1, itemLevel = 0): Hero {
  const hero = new Hero({ id, name: id, classId, rarity: 'green' });
  while (hero.getLevel() < level) hero.addXp(hero.getXpToNextLevel());
  if (itemLevel > 0) {
    for (const slot of ['weapon', 'armor', 'trinket'] as const) {
      const item: Item = { id: `${id}-${slot}`, slot, rarity: 'green', itemLevel, extraStats: [] };
      hero.equip(item);
    }
  }
  return hero;
}

function roleOf(hero: Hero): string {
  return hero.getClass().role;
}

describe('RAID_ROLES und RAID_GUESTS', () => {
  it('ein Raid hat 2 Tanks, 2 Heiler und 6 Schaden', () => {
    expect(RAID_ROLES).toEqual({ tank: 2, healer: 2, damage: 6 });
  });

  it('für jede Rolle gibt es so viele Gäste wie Plätze', () => {
    expect(RAID_GUESTS.tank).toHaveLength(RAID_ROLES.tank);
    expect(RAID_GUESTS.healer).toHaveLength(RAID_ROLES.healer);
    expect(RAID_GUESTS.damage).toHaveLength(RAID_ROLES.damage);
  });
});

describe('buildRaidLineup mit der Startgruppe', () => {
  it('stellt 10 Kämpfer auf: die 5 eigenen Helden und 5 Gäste', () => {
    const heroes = createStartGroup();
    const lineup = buildRaidLineup(heroes);
    expect(lineup.fighters).toHaveLength(10);
    expect(lineup.guestIds).toHaveLength(5);
    expect(lineup.benchIds).toEqual([]);
    for (const hero of heroes) {
      expect(lineup.fighters).toContain(hero);
    }
  });

  it('Reihenfolge: Tanks, Heiler, Schaden; eigene Helden vor den Gästen', () => {
    const lineup = buildRaidLineup(createStartGroup());
    expect(lineup.fighters.map(roleOf)).toEqual([
      'tank', 'tank', 'healer', 'healer', 'damage', 'damage', 'damage', 'damage', 'damage', 'damage',
    ]);
    expect(lineup.fighters.map((hero) => hero.id).slice(0, 1)).toEqual(['kaffeetank']);
    expect(lineup.fighters[2]?.id).toBe('omagerda');
    expect(lineup.fighters.slice(4, 7).map((hero) => hero.id)).toEqual(['xxschattenxx', 'messerjoe', 'funkelfee']);
  });

  it('Gäste kommen von vorne aus RAID_GUESTS, mit ids gast-1, gast-2, … in Aufstellungs-Reihenfolge', () => {
    const lineup = buildRaidLineup(createStartGroup());
    const guests = lineup.fighters.filter((hero) => lineup.guestIds.includes(hero.id));
    expect(guests.map((hero) => hero.id)).toEqual(['gast-1', 'gast-2', 'gast-3', 'gast-4', 'gast-5']);
    expect(lineup.guestIds).toEqual(['gast-1', 'gast-2', 'gast-3', 'gast-4', 'gast-5']);
    expect(guests.map((hero) => hero.classId)).toEqual(['guardian', 'priestess', 'rogue', 'mage', 'mage']);
    expect(guests.map((hero) => hero.name)).toEqual([
      RAID_GUESTS.tank[0]?.name, RAID_GUESTS.healer[0]?.name,
      RAID_GUESTS.damage[0]?.name, RAID_GUESTS.damage[1]?.name, RAID_GUESTS.damage[2]?.name,
    ]);
  });

  it('Gäste ohne eigene Items auf Level 1, wenn der Kader frisch ist', () => {
    const lineup = buildRaidLineup(createStartGroup());
    for (const hero of lineup.fighters.filter((entry) => lineup.guestIds.includes(entry.id))) {
      expect(hero.getLevel()).toBe(1);
      expect(hero.getItemLevel()).toBe(0);
      expect(hero.getEquipped('weapon')).toBeUndefined();
    }
  });
});

describe('Stärke der Gäste', () => {
  it('Gäste bekommen das gerundete Durchschnitts-Level und das Durchschnitts-Item-Level der eigenen Raid-Helden', () => {
    const heroes = [
      makeHero('t', 'guardian', 4, 10),
      makeHero('h', 'priestess', 5, 12),
      makeHero('d1', 'rogue', 6, 14),
      makeHero('d2', 'mage', 5, 11),
    ];
    // Level: (4 + 5 + 6 + 5) / 4 = 5; Item-Level: (10 + 12 + 14 + 11) / 4 = 11,75 → abgerundet 11
    const lineup = buildRaidLineup(heroes);
    const guests = lineup.fighters.filter((hero) => lineup.guestIds.includes(hero.id));
    expect(guests).toHaveLength(6);
    for (const guest of guests) {
      expect(guest.getLevel()).toBe(5);
      expect(guest.getItemLevel()).toBe(11);
      expect(guest.getEquipped('weapon')?.rarity).toBe('green');
      expect(guest.getEquipped('armor')?.itemLevel).toBe(11);
      expect(guest.getEquipped('trinket')?.id).toBe(`${guest.id}-trinket`);
    }
  });

  it('das Level wird kaufmännisch gerundet', () => {
    // (2 + 3) / 2 = 2,5 → 3
    const lineup = buildRaidLineup([makeHero('t', 'guardian', 2), makeHero('h', 'priestess', 3)]);
    const guest = lineup.fighters.find((hero) => hero.id === 'gast-1');
    expect(guest?.getLevel()).toBe(3);
  });
});

describe('Plätze, Bank und Auswahl', () => {
  it('pro Rolle kommen die Helden mit dem höchsten Item-Level in den Raid, der Rest auf die Bank', () => {
    const heroes = [
      makeHero('t1', 'guardian', 1, 5),
      makeHero('t2', 'bearwarden', 1, 9),
      makeHero('t3', 'guardian', 1, 7),
      makeHero('h1', 'priestess'),
    ];
    const lineup = buildRaidLineup(heroes);
    expect(lineup.fighters.slice(0, 2).map((hero) => hero.id)).toEqual(['t2', 't3']);
    expect(lineup.benchIds).toEqual(['t1']);
    expect(lineup.fighters.map((hero) => hero.id)).not.toContain('t1');
  });

  it('bei gleichem Item-Level entscheidet die Reihenfolge im Kader', () => {
    const heroes = [makeHero('a', 'rogue', 1, 6), makeHero('b', 'mage', 1, 8), makeHero('c', 'rogue', 1, 6)];
    const lineup = buildRaidLineup(heroes);
    expect(lineup.fighters.slice(4, 7).map((hero) => hero.id)).toEqual(['b', 'a', 'c']);
  });

  it('die Bank steht in Kader-Reihenfolge', () => {
    const heroes = [
      makeHero('h1', 'priestess', 1, 1),
      makeHero('h2', 'shaman', 1, 9),
      makeHero('h3', 'priestess', 1, 3),
      makeHero('h4', 'shaman', 1, 2),
    ];
    const lineup = buildRaidLineup(heroes);
    expect(lineup.benchIds).toEqual(['h1', 'h4']);
  });

  it('ein voller Kader mit 10 passenden Helden braucht keine Gäste', () => {
    const classes: ClassId[] = ['guardian', 'bearwarden', 'priestess', 'shaman', 'rogue', 'rogue', 'mage', 'mage', 'huntress', 'berserker'];
    const heroes = classes.map((classId, index) => makeHero(`h${index}`, classId, 3, 6));
    const lineup = buildRaidLineup(heroes);
    expect(lineup.guestIds).toEqual([]);
    expect(lineup.fighters).toHaveLength(10);
    expect(lineup.benchIds).toEqual([]);
  });

  it('verändert die eigenen Helden nicht', () => {
    const heroes = createStartGroup();
    buildRaidLineup(heroes);
    for (const hero of heroes) {
      expect(hero.getLevel()).toBe(1);
      expect(hero.getItemLevel()).toBe(0);
    }
  });

  it('ohne eigene Helden besteht der Raid nur aus Gästen auf Level 1', () => {
    const lineup = buildRaidLineup([]);
    expect(lineup.fighters).toHaveLength(10);
    expect(lineup.guestIds).toHaveLength(10);
    expect(lineup.fighters.every((hero) => hero.getLevel() === 1)).toBe(true);
  });
});

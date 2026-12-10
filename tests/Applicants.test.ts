// Tests für Ticket #90: die Bewerber (KONZEPT.md, Abschnitt 3.3).
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { Applicant } from '../src/core/applicantTypes';
import type { HeroRarityId, Item, Slot } from '../src/core/types';
import { APPLICANT_NAMES, APPLICANT_RULES } from '../src/data/applicants';
import { CLASSES } from '../src/data/classes';
import { createHeroFromApplicant, getApplicantStart, pickApplicantRarity, rollApplicants } from '../src/systems/Applicants';
import { Hero } from '../src/systems/Hero';

// Baut einen Helden mit Level und (ab 1) gleich hoher Ausrüstung auf allen 3 Plätzen.
function makeHero(id: string, level: number, itemLevel: number): Hero {
  const hero = new Hero({ id, name: id, classId: 'rogue', rarity: 'green' });
  while (hero.getLevel() < level) hero.addXp(hero.getXpToNextLevel());
  if (itemLevel > 0) {
    for (const slot of ['weapon', 'armor', 'trinket'] as const) {
      hero.equip({ id: `${id}-${slot}`, slot, rarity: 'green', itemLevel, extraStats: [] });
    }
  }
  return hero;
}

describe('getApplicantStart', () => {
  it('startet 2 Level und 2 Item-Level unter dem jeweils schwächsten Helden', () => {
    const roster = [makeHero('a', 8, 12), makeHero('b', 6, 14), makeHero('c', 9, 10)];
    expect(getApplicantStart(roster)).toEqual({ level: 4, itemLevel: 8 });
  });

  it('geht nie unter Level 1 und Item-Level 0', () => {
    expect(getApplicantStart([makeHero('a', 2, 1)])).toEqual({ level: 1, itemLevel: 0 });
    expect(getApplicantStart([])).toEqual({ level: 1, itemLevel: 0 });
  });
});

describe('pickApplicantRarity', () => {
  // Zählt die Seltenheiten aus vielen Würfen.
  function countRarities(week: number): Record<HeroRarityId, number> {
    const random = new Random(7);
    const counts: Record<HeroRarityId, number> = { green: 0, blue: 0, purple: 0, orange: 0 };
    for (let index = 0; index < 2000; index += 1) counts[pickApplicantRarity(week, random)] += 1;
    return counts;
  }

  it('in Woche 1 und 2 nur grün und blau, meistens grün', () => {
    for (const week of [1, 2]) {
      const counts = countRarities(week);
      expect(counts.purple + counts.orange).toBe(0);
      expect(counts.green).toBeGreaterThan(counts.blue);
      expect(counts.blue).toBeGreaterThan(0);
    }
  });

  it('ab Woche 3 auch lila, ab Woche 5 selten orange', () => {
    const week3 = countRarities(3);
    expect(week3.purple).toBeGreaterThan(0);
    expect(week3.orange).toBe(0);
    const week5 = countRarities(5);
    expect(week5.orange).toBeGreaterThan(0);
    expect(week5.orange).toBeLessThan(week5.purple);
  });
});

describe('rollApplicants', () => {
  const roster = [makeHero('kaffeetank', 6, 9), makeHero('omagerda', 5, 8)];
  const input = (seed: number) => ({ random: new Random(seed), week: 2, roster, takenNames: ['Heilomat', 'BrokkLP'], firstNumber: 4 });

  it('liefert so viele Bewerber wie APPLICANT_RULES.perWeek mit fortlaufenden ids', () => {
    const applicants = rollApplicants(input(1));
    expect(applicants).toHaveLength(APPLICANT_RULES.perWeek);
    expect(applicants.map((applicant) => applicant.id)).toEqual(['bewerber-4', 'bewerber-5', 'bewerber-6']);
  });

  it('nimmt Namen aus der Liste, nie einen vergebenen und nie zweimal', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const names = rollApplicants(input(seed)).map((applicant) => applicant.name);
      expect(new Set(names).size).toBe(names.length);
      for (const name of names) {
        expect(APPLICANT_NAMES).toContain(name);
        expect(['Heilomat', 'BrokkLP']).not.toContain(name);
      }
    }
  });

  it('hat eine echte Klasse, eine Seltenheit der Woche und das Start-Level aus dem Kader', () => {
    const classIds = CLASSES.map((entry) => entry.id);
    for (const applicant of rollApplicants(input(3))) {
      expect(classIds).toContain(applicant.classId);
      expect(['green', 'blue']).toContain(applicant.rarity);
      expect(applicant.level).toBe(3);
      expect(applicant.itemLevel).toBe(6);
    }
  });

  it('ist mit gleichem Startwert gleich und mischt über viele Würfe die Klassen', () => {
    expect(rollApplicants(input(9))).toEqual(rollApplicants(input(9)));
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const applicant of rollApplicants(input(seed))) seen.add(applicant.classId);
    }
    expect(seen.size).toBe(CLASSES.length);
  });
});

describe('createHeroFromApplicant', () => {
  const applicant: Applicant = { id: 'bewerber-1', name: 'Lootfee', classId: 'shaman', rarity: 'blue', level: 4, itemLevel: 7 };

  it('baut einen Helden mit den Angaben des Bewerbers, ohne übrige EP', () => {
    const hero = createHeroFromApplicant(applicant);
    expect(hero.id).toBe('bewerber-1');
    expect(hero.name).toBe('Lootfee');
    expect(hero.classId).toBe('shaman');
    expect(hero.rarity).toBe('blue');
    expect(hero.getLevel()).toBe(4);
    expect(hero.getXp()).toBe(0);
  });

  it('bringt 3 grüne Items ohne Zusatzwerte auf dem Item-Level mit', () => {
    const hero = createHeroFromApplicant(applicant);
    const slots: Slot[] = ['weapon', 'armor', 'trinket'];
    for (const slot of slots) {
      const item: Item | undefined = hero.getEquipped(slot);
      expect(item).toEqual({ id: `bewerber-1-${slot}`, slot, rarity: 'green', itemLevel: 7, extraStats: [] });
    }
    expect(hero.getItemLevel()).toBe(7);
  });

  it('kommt bei Item-Level 0 ohne Ausrüstung', () => {
    const hero = createHeroFromApplicant({ ...applicant, itemLevel: 0, level: 1 });
    expect(hero.getEquipped('weapon')).toBeUndefined();
    expect(hero.getItemLevel()).toBe(0);
    expect(hero.getLevel()).toBe(1);
  });
});

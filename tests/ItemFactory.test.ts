// Tests für Ticket #1: Seltenheiten und Items erzeugen.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { RarityId, Slot } from '../src/core/types';
import { EXTRA_STATS, RARITIES } from '../src/data/rarities';
import { createItem, getRarity } from '../src/systems/ItemFactory';

const ALL_RARITIES: RarityId[] = ['grey', 'white', 'green', 'blue', 'purple', 'orange'];

describe('RARITIES', () => {
  it('enthält die 6 Seltenheiten in der richtigen Reihenfolge', () => {
    expect(RARITIES.map((rarity) => rarity.id)).toEqual(ALL_RARITIES);
  });

  it('hat die Werte aus dem Ticket', () => {
    expect(RARITIES.map((rarity) => rarity.name)).toEqual(['Grau', 'Weiß', 'Grün', 'Blau', 'Lila', 'Orange']);
    expect(RARITIES.map((rarity) => rarity.itemLevelBonus)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(RARITIES.map((rarity) => rarity.extraStatCount)).toEqual([0, 0, 1, 1, 2, 2]);
    expect(RARITIES.map((rarity) => rarity.cssVar)).toEqual(ALL_RARITIES.map((id) => `--rarity-${id}`));
  });
});

describe('EXTRA_STATS', () => {
  it('enthält Krit, Tempo und Leben', () => {
    expect(EXTRA_STATS).toEqual([
      { id: 'crit', name: 'Krit' },
      { id: 'haste', name: 'Tempo' },
      { id: 'health', name: 'Leben' },
    ]);
  });
});

describe('getRarity', () => {
  it('liefert den passenden Eintrag', () => {
    for (const id of ALL_RARITIES) {
      expect(getRarity(id).id).toBe(id);
    }
    expect(getRarity('purple').name).toBe('Lila');
  });
});

describe('createItem', () => {
  it('übernimmt id, Platz und Seltenheit', () => {
    const item = createItem({ id: 'item-1', slot: 'armor', rarity: 'blue', baseItemLevel: 10 }, new Random(1));
    expect(item.id).toBe('item-1');
    expect(item.slot).toBe('armor');
    expect(item.rarity).toBe('blue');
  });

  it('rechnet Item-Level = Grund-Item-Level + Bonus der Seltenheit', () => {
    const bonuses = [0, 2, 4, 6, 8, 10];
    ALL_RARITIES.forEach((rarity, index) => {
      const item = createItem({ id: 'x', slot: 'weapon', rarity, baseItemLevel: 20 }, new Random(5));
      expect(item.itemLevel).toBe(20 + (bonuses[index] ?? 0));
    });
  });

  it('gibt so viele verschiedene Zusatzwerte, wie die Seltenheit vorgibt', () => {
    const slots: Slot[] = ['weapon', 'armor', 'trinket'];
    const validStats = EXTRA_STATS.map((stat) => stat.id);
    for (let seed = 1; seed <= 50; seed++) {
      for (const rarity of ALL_RARITIES) {
        const slot = slots[seed % 3] ?? 'weapon';
        const item = createItem({ id: 'x', slot, rarity, baseItemLevel: 1 }, new Random(seed));
        expect(item.extraStats.length).toBe(getRarity(rarity).extraStatCount);
        expect(new Set(item.extraStats).size).toBe(item.extraStats.length);
        for (const stat of item.extraStats) {
          expect(validStats).toContain(stat);
        }
      }
    }
  });

  it('wählt die Zusatzwerte zufällig, aber mit gleichem Startwert immer gleich', () => {
    const first = createItem({ id: 'x', slot: 'weapon', rarity: 'purple', baseItemLevel: 1 }, new Random(99));
    const second = createItem({ id: 'x', slot: 'weapon', rarity: 'purple', baseItemLevel: 1 }, new Random(99));
    expect(first).toEqual(second);

    const seen = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      const item = createItem({ id: 'x', slot: 'weapon', rarity: 'green', baseItemLevel: 1 }, new Random(seed));
      seen.add(item.extraStats.join(','));
    }
    expect(seen.size).toBe(3);
  });
});

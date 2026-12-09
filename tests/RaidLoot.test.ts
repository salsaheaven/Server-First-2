// Tests für Ticket #23: die Raid-Beute „1 aus 3“.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { Item, RarityId } from '../src/core/types';
import { RAID_LOOT } from '../src/data/loot';
import { Hero } from '../src/systems/Hero';
import { getRarity } from '../src/systems/ItemFactory';
import { describeRaidLoot, rollRaidLoot } from '../src/systems/RaidLoot';

// Baut ein Item.
function makeItem(id: string, slot: Item['slot'], itemLevel: number): Item {
  return { id, slot, rarity: 'blue', itemLevel, extraStats: [] };
}

describe('RAID_LOOT', () => {
  it('hat 3 Karten und die Gewichte aus dem Konzept', () => {
    expect(RAID_LOOT).toEqual({ choices: 3, rarityWeights: { grey: 0, white: 0, green: 0, blue: 60, purple: 35, orange: 5 } });
  });
});

describe('rollRaidLoot', () => {
  it('würfelt 3 Items mit ids aus dem Präfix und Item-Level aus Grundwert plus Seltenheit', () => {
    const items = rollRaidLoot({ idPrefix: 'zwillinge-w1', baseItemLevel: 12 }, new Random(1));
    expect(items.map((item) => item.id)).toEqual(['zwillinge-w1-1', 'zwillinge-w1-2', 'zwillinge-w1-3']);
    for (const item of items) {
      expect(item.itemLevel).toBe(12 + getRarity(item.rarity).itemLevelBonus);
      expect(item.extraStats.length).toBe(getRarity(item.rarity).extraStatCount);
    }
  });

  it('ist mindestens Blau, Orange kommt selten vor, alle Plätze kommen vor', () => {
    const random = new Random(2);
    const counts: Record<RarityId, number> = { grey: 0, white: 0, green: 0, blue: 0, purple: 0, orange: 0 };
    const slots = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      for (const item of rollRaidLoot({ idPrefix: `r${i}`, baseItemLevel: 12 }, random)) {
        counts[item.rarity] += 1;
        slots.add(item.slot);
      }
    }
    expect(counts.grey + counts.white + counts.green).toBe(0);
    expect(counts.blue).toBeGreaterThan(counts.purple);
    expect(counts.orange).toBeGreaterThan(0);
    expect(counts.orange / 3000).toBeLessThan(0.1);
    expect([...slots].sort()).toEqual(['armor', 'trinket', 'weapon']);
  });

  it('liefert mit demselben Startwert dieselben Items', () => {
    expect(rollRaidLoot({ idPrefix: 'a', baseItemLevel: 12 }, new Random(3)))
      .toEqual(rollRaidLoot({ idPrefix: 'a', baseItemLevel: 12 }, new Random(3)));
  });
});

describe('describeRaidLoot', () => {
  it('zeigt je Karte den Helden mit dem größten Upgrade, in derselben Reihenfolge', () => {
    const tank = new Hero({ id: 'kaffeetank', name: 'Kaffeetank', classId: 'guardian', rarity: 'green' });
    const healer = new Hero({ id: 'omagerda', name: 'OmaGerda', classId: 'priestess', rarity: 'green' });
    tank.equip(makeItem('t1', 'weapon', 20));
    healer.equip(makeItem('h1', 'weapon', 8));
    tank.equip(makeItem('t2', 'armor', 5));
    healer.equip(makeItem('h2', 'armor', 9));
    tank.equip(makeItem('t3', 'trinket', 30));
    healer.equip(makeItem('h3', 'trinket', 30));
    const items = [makeItem('n1', 'weapon', 18), makeItem('n2', 'armor', 18), makeItem('n3', 'trinket', 18)];
    expect(describeRaidLoot(items, [tank, healer])).toEqual([
      { item: items[0], bestRecipientId: 'omagerda', upgrade: 10 },
      { item: items[1], bestRecipientId: 'kaffeetank', upgrade: 13 },
      { item: items[2], bestRecipientId: undefined, upgrade: 0 },
    ]);
  });

  it('verändert keinen Helden', () => {
    const hero = new Hero({ id: 'a', name: 'A', classId: 'rogue', rarity: 'green' });
    describeRaidLoot([makeItem('n1', 'weapon', 18)], [hero]);
    expect(hero.getEquipped('weapon')).toBeUndefined();
  });
});

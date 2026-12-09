// Tests für Ticket #11: die Dungeon-Kiste mit Pity.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { RarityId, Slot } from '../src/core/types';
import { CHEST_PITY, DUNGEON_CHEST_WEIGHTS } from '../src/data/loot';
import { RARITIES } from '../src/data/rarities';
import { LootSystem } from '../src/systems/LootSystem';
import { getRarity } from '../src/systems/ItemFactory';

// Ist die Seltenheit mindestens Blau?
function isRare(rarity: RarityId): boolean {
  const order = RARITIES.map((entry) => entry.id);
  return order.indexOf(rarity) >= order.indexOf(CHEST_PITY.minRarity);
}

describe('Daten', () => {
  it('haben die Gewichte und die Pity aus dem Konzept', () => {
    expect(DUNGEON_CHEST_WEIGHTS).toEqual({ grey: 25, white: 35, green: 25, blue: 12, purple: 3, orange: 0 });
    expect(CHEST_PITY).toEqual({ chestsWithoutRare: 7, minRarity: 'blue' });
  });
});

describe('LootSystem.rollDungeonRarity', () => {
  it('startet mit Zähler 0', () => {
    expect(new LootSystem().getChestsSinceRare()).toBe(0);
  });

  it('würfelt nie Orange, aber alle anderen Seltenheiten', () => {
    const loot = new LootSystem();
    const random = new Random(1);
    const seen = new Set<RarityId>();
    for (let i = 0; i < 3000; i++) {
      seen.add(loot.rollDungeonRarity(random));
    }
    expect(seen.has('orange')).toBe(false);
    expect([...seen].sort()).toEqual(['blue', 'green', 'grey', 'purple', 'white']);
  });

  it('Weiß ist am häufigsten, Lila am seltensten', () => {
    const loot = new LootSystem();
    const random = new Random(2);
    const counts: Record<RarityId, number> = { grey: 0, white: 0, green: 0, blue: 0, purple: 0, orange: 0 };
    for (let i = 0; i < 5000; i++) {
      counts[loot.rollDungeonRarity(random)] += 1;
    }
    expect(counts.white).toBeGreaterThan(counts.grey);
    expect(counts.white).toBeGreaterThan(counts.green);
    expect(counts.purple).toBeLessThan(counts.blue);
    expect(counts.purple).toBeGreaterThan(0);
  });

  it('zählt Kisten ohne Blau mit und setzt den Zähler bei Blau oder besser auf 0', () => {
    const loot = new LootSystem();
    const random = new Random(3);
    for (let i = 0; i < 500; i++) {
      const before = loot.getChestsSinceRare();
      const rarity = loot.rollDungeonRarity(random);
      expect(loot.getChestsSinceRare()).toBe(isRare(rarity) ? 0 : before + 1);
    }
  });

  it('gibt nie mehr als 7 Kisten am Stück ohne Blau oder besser', () => {
    const loot = new LootSystem();
    const random = new Random(4);
    let streak = 0;
    let longest = 0;
    for (let i = 0; i < 5000; i++) {
      streak = isRare(loot.rollDungeonRarity(random)) ? 0 : streak + 1;
      longest = Math.max(longest, streak);
    }
    expect(longest).toBe(CHEST_PITY.chestsWithoutRare);
  });

  it('garantiert nach 7 Kisten ohne Blau mindestens Blau (Blau oder Lila)', () => {
    const seen = new Set<RarityId>();
    for (let seed = 1; seed <= 200; seed++) {
      const loot = LootSystem.fromSaveData({ chestsSinceRare: 7 });
      const rarity = loot.rollDungeonRarity(new Random(seed));
      expect(['blue', 'purple']).toContain(rarity);
      expect(loot.getChestsSinceRare()).toBe(0);
      seen.add(rarity);
    }
    expect([...seen].sort()).toEqual(['blue', 'purple']);
  });

  it('ergibt auf Dauer etwa jede fünfte Kiste Blau oder besser', () => {
    const loot = new LootSystem();
    const random = new Random(5);
    let rare = 0;
    for (let i = 0; i < 10000; i++) {
      if (isRare(loot.rollDungeonRarity(random))) rare += 1;
    }
    expect(rare / 10000).toBeGreaterThan(0.17);
    expect(rare / 10000).toBeLessThan(0.25);
  });
});

describe('LootSystem.openDungeonChest', () => {
  it('erzeugt ein Item mit der id und dem Item-Level aus Grundwert plus Seltenheit', () => {
    const loot = new LootSystem();
    const random = new Random(6);
    for (let i = 0; i < 100; i++) {
      const item = loot.openDungeonChest({ id: `kiste-${i}`, baseItemLevel: 5 }, random);
      expect(item.id).toBe(`kiste-${i}`);
      expect(item.itemLevel).toBe(5 + getRarity(item.rarity).itemLevelBonus);
      expect(item.extraStats.length).toBe(getRarity(item.rarity).extraStatCount);
    }
  });

  it('würfelt alle 3 Plätze aus', () => {
    const loot = new LootSystem();
    const random = new Random(7);
    const slots = new Set<Slot>();
    for (let i = 0; i < 100; i++) {
      slots.add(loot.openDungeonChest({ id: `kiste-${i}`, baseItemLevel: 5 }, random).slot);
    }
    expect([...slots].sort()).toEqual(['armor', 'trinket', 'weapon']);
  });

  it('zählt auch beim Öffnen einer Kiste die Pity mit', () => {
    const loot = LootSystem.fromSaveData({ chestsSinceRare: 7 });
    const item = loot.openDungeonChest({ id: 'kiste', baseItemLevel: 5 }, new Random(8));
    expect(isRare(item.rarity)).toBe(true);
    expect(loot.getChestsSinceRare()).toBe(0);
  });

  it('liefert mit demselben Startwert dieselben Items', () => {
    const first = new LootSystem();
    const second = new LootSystem();
    const randomA = new Random(9);
    const randomB = new Random(9);
    for (let i = 0; i < 20; i++) {
      expect(first.openDungeonChest({ id: `k${i}`, baseItemLevel: 5 }, randomA))
        .toEqual(second.openDungeonChest({ id: `k${i}`, baseItemLevel: 5 }, randomB));
    }
  });
});

describe('Speichern und Laden', () => {
  it('speichert den Pity-Zähler als einfaches Objekt', () => {
    const loot = new LootSystem();
    const random = new Random(10);
    for (let i = 0; i < 13; i++) loot.rollDungeonRarity(random);
    const data = loot.toSaveData();
    expect(data).toEqual({ chestsSinceRare: loot.getChestsSinceRare() });
    expect(LootSystem.fromSaveData(data).getChestsSinceRare()).toBe(loot.getChestsSinceRare());
  });

  it('würfelt nach dem Laden genau so weiter wie ohne Speichern', () => {
    const loot = LootSystem.fromSaveData({ chestsSinceRare: 4 });
    const copy = LootSystem.fromSaveData(loot.toSaveData());
    const randomA = new Random(11);
    const randomB = new Random(11);
    for (let i = 0; i < 30; i++) {
      expect(loot.rollDungeonRarity(randomA)).toBe(copy.rollDungeonRarity(randomB));
    }
  });
});

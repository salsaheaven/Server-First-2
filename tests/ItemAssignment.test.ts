// Tests für Ticket #12: Beute automatisch an den Helden mit dem größten Upgrade verteilen.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import type { ClassId, Item, Slot } from '../src/core/types';
import { Hero } from '../src/systems/Hero';
import { assignItem, findBestRecipient, getUpgrade } from '../src/systems/ItemAssignment';

// Baut einen Helden ohne Ausrüstung.
function makeHero(id: string, classId: ClassId = 'rogue'): Hero {
  return new Hero({ id, name: id, classId, rarity: 'green' });
}

// Baut ein Item.
function makeItem(id: string, slot: Slot, itemLevel: number): Item {
  return { id, slot, rarity: 'green', itemLevel, extraStats: [] };
}

describe('getUpgrade', () => {
  it('ist bei leerem Platz das volle Item-Level', () => {
    expect(getUpgrade(makeHero('a'), makeItem('neu', 'weapon', 9))).toBe(9);
  });

  it('ist der Unterschied zum Item im selben Platz, auch negativ', () => {
    const hero = makeHero('a');
    hero.equip(makeItem('alt', 'weapon', 7));
    hero.equip(makeItem('ruestung', 'armor', 20));
    expect(getUpgrade(hero, makeItem('neu', 'weapon', 10))).toBe(3);
    expect(getUpgrade(hero, makeItem('neu', 'weapon', 7))).toBe(0);
    expect(getUpgrade(hero, makeItem('neu', 'weapon', 5))).toBe(-2);
  });
});

describe('findBestRecipient', () => {
  it('wählt den Helden mit dem größten Upgrade', () => {
    const a = makeHero('a');
    const b = makeHero('b');
    const c = makeHero('c');
    a.equip(makeItem('a1', 'armor', 8));
    b.equip(makeItem('b1', 'armor', 3));
    c.equip(makeItem('c1', 'armor', 6));
    expect(findBestRecipient([a, b, c], makeItem('neu', 'armor', 10))).toBe(b);
  });

  it('nimmt bei Gleichstand den ersten in der Liste', () => {
    const a = makeHero('a');
    const b = makeHero('b');
    expect(findBestRecipient([a, b], makeItem('neu', 'trinket', 5))).toBe(a);
    expect(findBestRecipient([b, a], makeItem('neu', 'trinket', 5))).toBe(b);
  });

  it('findet niemanden, wenn es für keinen ein Upgrade ist', () => {
    const a = makeHero('a');
    a.equip(makeItem('a1', 'weapon', 10));
    expect(findBestRecipient([a], makeItem('neu', 'weapon', 10))).toBeUndefined();
    expect(findBestRecipient([], makeItem('neu', 'weapon', 10))).toBeUndefined();
  });
});

describe('assignItem', () => {
  it('füllt einen leeren Platz: nichts wird verschenkt', () => {
    const a = makeHero('a');
    const item = makeItem('neu', 'weapon', 9);
    const result = assignItem([a], item);
    expect(result).toEqual({ recipient: a, upgrade: 9, giftedItem: undefined });
    expect(a.getEquipped('weapon')).toBe(item);
  });

  it('ersetzt ein schlechteres Item: das alte wird verschenkt', () => {
    const a = makeHero('a');
    const b = makeHero('b');
    const old = makeItem('alt', 'armor', 4);
    a.equip(makeItem('a1', 'armor', 12));
    b.equip(old);
    const item = makeItem('neu', 'armor', 10);
    const result = assignItem([a, b], item);
    expect(result.recipient).toBe(b);
    expect(result.upgrade).toBe(6);
    expect(result.giftedItem).toBe(old);
    expect(b.getEquipped('armor')).toBe(item);
    expect(a.getEquipped('armor')?.id).toBe('a1');
  });

  it('verschenkt das neue Item, wenn es niemand braucht, und ändert keinen Helden', () => {
    const a = makeHero('a');
    const own = makeItem('a1', 'trinket', 15);
    a.equip(own);
    const item = makeItem('neu', 'trinket', 9);
    const result = assignItem([a], item);
    expect(result).toEqual({ recipient: undefined, upgrade: 0, giftedItem: item });
    expect(a.getEquipped('trinket')).toBe(own);
  });

  it('schaut nur auf den passenden Platz', () => {
    const a = makeHero('a', 'guardian');
    const b = makeHero('b', 'priestess');
    a.equip(makeItem('a1', 'weapon', 1));
    b.equip(makeItem('b1', 'weapon', 20));
    b.equip(makeItem('b2', 'armor', 1));
    a.equip(makeItem('a2', 'armor', 20));
    expect(assignItem([a, b], makeItem('neu', 'weapon', 10)).recipient).toBe(a);
    expect(assignItem([a, b], makeItem('neu2', 'armor', 10)).recipient).toBe(b);
  });
});

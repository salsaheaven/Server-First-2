// Tests für Ticket #3: Held mit Werten, Level, EP und Ausrüstung.
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import type { Item } from '../src/core/types';
import { Hero } from '../src/systems/Hero';

function makeItem(slot: Item['slot'], itemLevel: number, extraStats: Item['extraStats'] = []): Item {
  return { id: `${slot}-${itemLevel}`, slot, rarity: 'green', itemLevel, extraStats };
}

describe('Hero: Grundlagen', () => {
  it('startet auf Level 1 ohne EP und ohne Ausrüstung', () => {
    const hero = new Hero({ id: 'h1', name: 'Kaffeetank', classId: 'guardian', rarity: 'green' });
    expect(hero.id).toBe('h1');
    expect(hero.name).toBe('Kaffeetank');
    expect(hero.classId).toBe('guardian');
    expect(hero.rarity).toBe('green');
    expect(hero.getLevel()).toBe(1);
    expect(hero.getXp()).toBe(0);
    expect(hero.getEquipped('weapon')).toBeUndefined();
    expect(hero.getClass().name).toBe('Wächter');
  });
});

describe('Hero: Werte', () => {
  it('nimmt auf Level 1 ohne Ausrüstung die Grundwerte der Klasse', () => {
    const stats = new Hero({ id: 'h', name: 'A', classId: 'guardian', rarity: 'green' }).getStats();
    expect(stats.maxHealth).toBe(160);
    expect(stats.power).toBe(10);
    expect(stats.armor).toBe(30);
    expect(stats.critChance).toBeCloseTo(0.05);
  });

  it('rechnet Level-Wachstum und Seltenheit ein', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'rogue', rarity: 'purple' });
    hero.addXp(250); // Level 3
    const stats = hero.getStats();
    // Leben (110 + 2×10) × 1.1 = 143, Kraft (16 + 2×1.6) × 1.1 = 21.12 → 21.1, Rüstung (12 + 2×1) × 1.1 = 15.4 → 15
    expect(stats.maxHealth).toBe(143);
    expect(stats.power).toBe(21.1);
    expect(stats.armor).toBe(15);
  });

  it('rechnet Ausrüstung und Zusatzwerte ein', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'rogue', rarity: 'purple' });
    hero.addXp(250); // Level 3
    hero.equip(makeItem('weapon', 10, ['haste']));
    hero.equip(makeItem('armor', 10, ['health', 'crit']));
    hero.equip(makeItem('trinket', 10));
    const stats = hero.getStats();
    // Leben: (143 + 10×3 + 10×2) × 1.1 = 212.3 → 212
    expect(stats.maxHealth).toBe(212);
    // Kraft: (21.12 + 10×1 + 10×0.5) × 1.08 = 39.0096 → 39
    expect(stats.power).toBe(39);
    // Rüstung: 15.4 + 10×2 = 35.4 → 35
    expect(stats.armor).toBe(35);
    expect(stats.critChance).toBeCloseTo(0.1);
  });
});

describe('Hero: Level und EP', () => {
  it('braucht 100 EP für Level 2 und 150 für Level 3', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'mage', rarity: 'green' });
    expect(hero.getXpToNextLevel()).toBe(100);
    expect(hero.addXp(99)).toBe(0);
    expect(hero.getLevel()).toBe(1);
    expect(hero.addXp(1)).toBe(1);
    expect(hero.getLevel()).toBe(2);
    expect(hero.getXp()).toBe(0);
    expect(hero.getXpToNextLevel()).toBe(150);
  });

  it('kann mit einer großen Menge EP mehrere Level aufsteigen', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'mage', rarity: 'green' });
    expect(hero.addXp(260)).toBe(2);
    expect(hero.getLevel()).toBe(3);
    expect(hero.getXp()).toBe(10);
  });

  it('bleibt auf Level 20 stehen und verwirft überzählige EP', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'mage', rarity: 'green' });
    expect(hero.addXp(1_000_000)).toBe(19);
    expect(hero.getLevel()).toBe(20);
    expect(hero.getXp()).toBe(0);
    expect(hero.getXpToNextLevel()).toBe(0);
    expect(hero.addXp(500)).toBe(0);
    expect(hero.getXp()).toBe(0);
  });
});

describe('Hero: Ausrüstung', () => {
  it('legt ein Item in seinen Platz und gibt das alte zurück', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'shaman', rarity: 'green' });
    const first = makeItem('weapon', 5);
    const second = makeItem('weapon', 8);
    expect(hero.equip(first)).toBeUndefined();
    expect(hero.getEquipped('weapon')).toEqual(first);
    expect(hero.equip(second)).toEqual(first);
    expect(hero.getEquipped('weapon')).toEqual(second);
  });

  it('berechnet das Item-Level als abgerundeten Durchschnitt aller 3 Plätze (leer = 0)', () => {
    const hero = new Hero({ id: 'h', name: 'A', classId: 'shaman', rarity: 'green' });
    expect(hero.getItemLevel()).toBe(0);
    hero.equip(makeItem('weapon', 10));
    expect(hero.getItemLevel()).toBe(3);
    hero.equip(makeItem('armor', 11));
    hero.equip(makeItem('trinket', 12));
    expect(hero.getItemLevel()).toBe(11);
  });
});

describe('Hero: Speichern', () => {
  it('stellt nach dem Laden denselben Helden wieder her', () => {
    const hero = new Hero({ id: 'h7', name: 'Funkelfee', classId: 'mage', rarity: 'blue' });
    hero.addXp(320);
    hero.equip(makeItem('weapon', 9, ['crit']));
    const copy = Hero.fromSaveData(JSON.parse(JSON.stringify(hero.toSaveData())));
    expect(copy.id).toBe('h7');
    expect(copy.name).toBe('Funkelfee');
    expect(copy.getLevel()).toBe(hero.getLevel());
    expect(copy.getXp()).toBe(hero.getXp());
    expect(copy.getEquipped('weapon')).toEqual(hero.getEquipped('weapon'));
    expect(copy.getStats()).toEqual(hero.getStats());
  });
});

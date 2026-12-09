// Tests für Ticket #5: der Kampf-Simulator (ein Kampf: Helden gegen eine oder mehrere Gegner).
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { BattleResult, ClassId, EnemyData, MechanicData } from '../src/core/types';
import { COMBAT_RULES } from '../src/data/combatRules';
import { PILZLING } from '../src/data/enemies';
import { Hero } from '../src/systems/Hero';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';

const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];
const NO_INTERRUPT_GROUP: ClassId[] = ['bearwarden', 'priestess', 'berserker', 'mage', 'huntress'];

// Baut eine Gruppe aus Helden auf Level 1 (Seltenheit Grün, ohne Ausrüstung).
function makeGroup(classIds: ClassId[]): Hero[] {
  return classIds.map((classId, index) => new Hero({ id: `held-${index}`, name: `Held ${index}`, classId, rarity: 'green' }));
}

// Baut einen Testgegner.
function makeEnemy(values: Partial<EnemyData> & { mechanics?: MechanicData[] }): EnemyData {
  return { id: 'dummy', name: 'Übungspuppe', isBoss: true, maxHealth: 1000, power: 10, armor: 0, mechanics: [], ...values };
}

// Summe aller Werte eines Objekts.
function sum(values: Record<string, number>): number {
  return Object.values(values).reduce((total, value) => total + value, 0);
}

// Schaden, den die Helden insgesamt erlitten haben (aus den Ereignissen).
function damageTakenByHeroes(result: BattleResult, heroes: Hero[]): number {
  const heroIds = new Set(heroes.map((hero) => hero.id));
  return result.events
    .filter((event) => event.type === 'damage' && event.targetId !== undefined && heroIds.has(event.targetId))
    .reduce((total, event) => total + (event.amount ?? 0), 0);
}

describe('simulateBattle: Ausgang', () => {
  it('liefert mit demselben Startwert dasselbe Ergebnis', () => {
    const enemy = makeEnemy({ maxHealth: 800, power: 20, mechanics: [{ id: 'm', name: 'M', counter: 'interrupt', everyRounds: 3, power: 1 }] });
    const first = simulateBattle(makeGroup(START_GROUP), [enemy], new Random(7));
    const second = simulateBattle(makeGroup(START_GROUP), [enemy], new Random(7));
    expect(first).toEqual(second);
  });

  it('gewinnt sofort gegen einen Gegner mit 1 Leben', () => {
    const result = simulateBattle(makeGroup(START_GROUP), [makeEnemy({ maxHealth: 1 })], new Random(1));
    expect(result.won).toBe(true);
    expect(result.rounds).toBe(1);
    expect(result.bossHealthPercent).toBe(0);
    expect(result.survivorIds.length).toBe(5);
  });

  it('verliert gegen einen übermächtigen Gegner, und alle Helden fallen', () => {
    const heroes = makeGroup(START_GROUP);
    const result = simulateBattle(heroes, [makeEnemy({ maxHealth: 1_000_000, power: 10_000 })], new Random(1));
    expect(result.won).toBe(false);
    expect(result.survivorIds).toEqual([]);
    expect(result.bossHealthPercent).toBeGreaterThan(90);
    const deaths = result.events.filter((event) => event.type === 'death').map((event) => event.targetId);
    for (const hero of heroes) {
      expect(deaths).toContain(hero.id);
    }
  });

  it('verliert nach der Höchstzahl an Runden, wenn der Gegner nicht fällt', () => {
    const result = simulateBattle(makeGroup(START_GROUP), [makeEnemy({ maxHealth: 1_000_000, power: 0 })], new Random(1));
    expect(result.won).toBe(false);
    expect(result.rounds).toBe(COMBAT_RULES.maxRounds);
    expect(result.survivorIds.length).toBe(5);
    expect(result.bossHealthPercent).toBeGreaterThan(0);
    expect(result.bossHealthPercent).toBeLessThanOrEqual(100);
  });

  it('besiegt mehrere schwache Gegner nacheinander', () => {
    const result = simulateBattle(makeGroup(START_GROUP), [PILZLING, PILZLING, PILZLING], new Random(3));
    expect(result.won).toBe(true);
    expect(result.bossHealthPercent).toBe(0);
    const enemyDeaths = result.events.filter((event) => event.type === 'death' && !event.targetId?.startsWith('held-'));
    expect(enemyDeaths.length).toBe(3);
  });
});

describe('simulateBattle: Schaden, Rüstung und Heilung', () => {
  it('führt Schaden und Heilung für jeden Helden', () => {
    const heroes = makeGroup(START_GROUP);
    const result = simulateBattle(heroes, [makeEnemy({ maxHealth: 3000, power: 30 })], new Random(4));
    for (const hero of heroes) {
      expect(result.damageByHero[hero.id]).toBeTypeOf('number');
    }
    expect(result.damageByHero['held-2']).toBeGreaterThan(0);
    expect(result.healingByHero['held-1']).toBeGreaterThan(0);
    expect(result.healingByHero['held-2'] ?? 0).toBe(0);
  });

  it('Rüstung verringert den Schaden', () => {
    const withoutArmor = simulateBattle(makeGroup(START_GROUP), [makeEnemy({ maxHealth: 1_000_000, power: 0, armor: 0 })], new Random(5));
    const withArmor = simulateBattle(makeGroup(START_GROUP), [makeEnemy({ maxHealth: 1_000_000, power: 0, armor: 200 })], new Random(5));
    expect(sum(withArmor.damageByHero)).toBeLessThan(sum(withoutArmor.damageByHero) * 0.5);
  });

  it('meldet nur Fähigkeiten, die der Held auch hat', () => {
    const heroes = makeGroup(START_GROUP);
    const result = simulateBattle(heroes, [makeEnemy({ maxHealth: 2000, power: 20 })], new Random(6));
    for (const event of result.events.filter((entry) => entry.type === 'ability')) {
      const hero = heroes.find((entry) => entry.id === event.actorId);
      if (hero === undefined) continue; // Gegner
      expect(hero.getClass().abilities.map((ability) => ability.id)).toContain(event.abilityId);
    }
  });
});

describe('simulateBattle: Mechaniken und Konter', () => {
  const interruptEnemy = makeEnemy({
    maxHealth: 3000, power: 5,
    mechanics: [{ id: 'grosser-zauber', name: 'Großer Zauber', counter: 'interrupt', everyRounds: 2, power: 2 }],
  });

  it('kontert Unterbrechen mit Wächter und Schurken', () => {
    const result = simulateBattle(makeGroup(START_GROUP), [interruptEnemy], new Random(8));
    expect(result.mechanicsCountered).toBeGreaterThan(5);
    expect(result.mechanicsHit).toBe(0);
    expect(result.events.some((event) => event.type === 'mechanicStart' && event.counter === 'interrupt')).toBe(true);
    expect(result.events.some((event) => event.type === 'mechanicCountered' && event.counter === 'interrupt')).toBe(true);
  });

  it('ohne passenden Konter wirkt die Mechanik', () => {
    const result = simulateBattle(makeGroup(NO_INTERRUPT_GROUP), [interruptEnemy], new Random(8));
    expect(result.mechanicsCountered).toBe(0);
    expect(result.mechanicsHit).toBeGreaterThan(0);
    expect(result.events.some((event) => event.type === 'mechanicHit')).toBe(true);
  });

  it('Panzer: der Gegner nimmt weniger Schaden, wenn niemand Panzer brechen kann', () => {
    const group: ClassId[] = ['guardian', 'priestess', 'rogue', 'mage', 'huntress'];
    const plain = simulateBattle(makeGroup(group), [makeEnemy({ maxHealth: 1_000_000, power: 0 })], new Random(9));
    const armored = simulateBattle(makeGroup(group), [makeEnemy({
      maxHealth: 1_000_000, power: 0,
      mechanics: [{ id: 'panzer', name: 'Steinhaut', counter: 'breakArmor', everyRounds: 2, power: 0.9, duration: 2 }],
    })], new Random(9));
    expect(sum(armored.damageByHero)).toBeLessThan(sum(plain.damageByHero) * 0.8);
  });

  it('Wutanfall: die Helden nehmen mehr Schaden, wenn niemand ihn dämpfen kann', () => {
    const group: ClassId[] = ['guardian', 'priestess', 'rogue', 'mage', 'rogue'];
    const heroesPlain = makeGroup(group);
    const heroesAngry = makeGroup(group);
    const plain = simulateBattle(heroesPlain, [makeEnemy({ maxHealth: 1_000_000, power: 10 })], new Random(10));
    const angry = simulateBattle(heroesAngry, [makeEnemy({
      maxHealth: 1_000_000, power: 10,
      mechanics: [{ id: 'wut', name: 'Hitzeanfall', counter: 'calm', everyRounds: 3, power: 2, duration: 2 }],
    })], new Random(10));
    expect(damageTakenByHeroes(angry, heroesAngry)).toBeGreaterThan(damageTakenByHeroes(plain, heroesPlain));
  });

  it('Fluch: die Helden nehmen mehr Schaden, wenn niemand ihn lösen kann', () => {
    const group: ClassId[] = ['guardian', 'shaman', 'rogue', 'berserker', 'huntress'];
    const heroesPlain = makeGroup(group);
    const heroesCursed = makeGroup(group);
    const plain = simulateBattle(heroesPlain, [makeEnemy({ maxHealth: 1_000_000, power: 10 })], new Random(11));
    const cursed = simulateBattle(heroesCursed, [makeEnemy({
      maxHealth: 1_000_000, power: 10,
      mechanics: [{ id: 'fluch', name: 'Dornenfluch', counter: 'cleanse', everyRounds: 3, power: 3, duration: 3 }],
    })], new Random(11));
    expect(cursed.mechanicsHit).toBeGreaterThan(0);
    expect(damageTakenByHeroes(cursed, heroesCursed)).toBeGreaterThan(damageTakenByHeroes(plain, heroesPlain));
  });
});

// Tests für Ticket #25: Raid-Kampf mit Gast-Spielern, Sturmbund und Boss-Taktik.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { BattleResult, ClassId, EnemyData, TacticData } from '../src/core/types';
import { COMBAT_RULES } from '../src/data/combatRules';
import { BLITZ, DONNER } from '../src/data/enemies';
import { ALL_IN, CAREFUL, ONE_BY_ONE } from '../src/data/tactics';
import { Hero } from '../src/systems/Hero';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';

const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];

function makeGroup(classIds: ClassId[] = START_GROUP, prefix = 'held'): Hero[] {
  return classIds.map((classId, index) => new Hero({ id: `${prefix}-${index}`, name: `${prefix} ${index}`, classId, rarity: 'green' }));
}

function makeEnemy(values: Partial<EnemyData>): EnemyData {
  return { id: 'dummy', name: 'Übungspuppe', isBoss: true, maxHealth: 1_000_000, power: 0, armor: 0, mechanics: [], ...values };
}

function totalDamage(result: BattleResult): number {
  return Object.values(result.damageByHero).reduce((total, value) => total + value, 0);
}

// Schaden aller Gegner an Helden in einer bestimmten Runde.
function damageToHeroesInRound(result: BattleResult, round: number, actorPrefix: string): number {
  return result.events
    .filter((event) => event.type === 'damage' && event.round === round && event.actorId.startsWith(actorPrefix) && event.targetId?.startsWith('held'))
    .reduce((total, event) => total + (event.amount ?? 0), 0);
}

describe('Gast-Spieler', () => {
  it('machen nur 70 % Schaden', () => {
    const heroes = makeGroup(['rogue']);
    const enemy = makeEnemy({});
    const normal = simulateBattle(heroes, [enemy], new Random(1));
    const guest = simulateBattle(heroes, [enemy], new Random(1), { guestIds: ['held-0'] });
    expect(totalDamage(guest) / totalDamage(normal)).toBeCloseTo(COMBAT_RULES.guestStrength, 2);
  });

  it('kontern nie, eigene Helden schon', () => {
    const enemy = makeEnemy({ mechanics: [{ id: 'zauber', name: 'Zauber', counter: 'interrupt', everyRounds: 3, power: 0.1 }] });
    const heroes = makeGroup();
    const own = simulateBattle(heroes, [enemy], new Random(2));
    const guests = simulateBattle(heroes, [enemy], new Random(2), { guestIds: heroes.map((hero) => hero.id) });
    expect(own.mechanicsCountered).toBeGreaterThan(0);
    expect(own.mechanicsHit).toBe(0);
    expect(guests.mechanicsCountered).toBe(0);
    expect(guests.mechanicsHit).toBeGreaterThan(0);
  });
});

describe('Boss-Taktik', () => {
  it('Alles rein: 20 % mehr Schaden der Helden', () => {
    const heroes = makeGroup();
    const base = simulateBattle(heroes, [makeEnemy({})], new Random(3));
    const allIn = simulateBattle(heroes, [makeEnemy({})], new Random(3), { tactic: ALL_IN });
    expect(totalDamage(allIn) / totalDamage(base)).toBeCloseTo(1.2, 2);
  });

  it('Vorsichtig: 20 % weniger Schaden an den Helden', () => {
    const enemy = makeEnemy({ power: 20 });
    const base = simulateBattle(makeGroup(), [enemy], new Random(4));
    const careful = simulateBattle(makeGroup(), [enemy], new Random(4), { tactic: CAREFUL });
    expect(damageToHeroesInRound(careful, 1, 'dummy') / damageToHeroesInRound(base, 1, 'dummy')).toBeCloseTo(0.8, 5);
  });

  it('schwächt eine Mechanik, wenn die Taktik genau diese nennt', () => {
    const mechanic = { id: 'zauber', name: 'Zauber', counter: 'interrupt' as const, everyRounds: 1, power: 2 };
    const enemy = makeEnemy({ power: 20, mechanics: [mechanic] });
    const soften: TacticData = { id: 't', name: 'T', damageDealtFactor: 1, damageTakenFactor: 1, softens: { mechanicId: 'zauber', factor: 0.5 } };
    const guestIds = makeGroup().map((hero) => hero.id);
    const base = simulateBattle(makeGroup(), [enemy], new Random(5), { guestIds });
    const softened = simulateBattle(makeGroup(), [enemy], new Random(5), { guestIds, tactic: soften });
    // Runde 1: Ankündigung, Runde 2: der Zauber trifft alle.
    expect(damageToHeroesInRound(softened, 2, 'dummy') / damageToHeroesInRound(base, 2, 'dummy')).toBeCloseTo(0.5, 5);
  });
});

describe('Sturmbund', () => {
  const bond = { id: 'sturmbund', name: 'Sturmbund', powerBonus: 1 };
  const weak = makeEnemy({ id: 'schwach', maxHealth: 1, power: 10, bond });
  const strong = makeEnemy({ id: 'stark', power: 10, bond });

  it('stirbt einer, macht der andere doppelten Schaden', () => {
    const withBond = simulateBattle(makeGroup(), [weak, strong], new Random(6));
    const withoutBond = simulateBattle(makeGroup(), [{ ...weak, bond: undefined }, { ...strong, bond: undefined }], new Random(6));
    expect(withBond.events.some((event) => event.type === 'bond' && event.actorId === 'stark-1' && event.targetId === 'schwach-0')).toBe(true);
    expect(damageToHeroesInRound(withBond, 1, 'stark') / damageToHeroesInRound(withoutBond, 1, 'stark')).toBeCloseTo(2, 5);
  });

  it('„Einer nach dem anderen“ halbiert den Sturmbund', () => {
    const base = simulateBattle(makeGroup(), [{ ...weak, bond: undefined }, { ...strong, bond: undefined }], new Random(7));
    const oneByOne = simulateBattle(makeGroup(), [weak, strong], new Random(7), { tactic: ONE_BY_ONE });
    expect(damageToHeroesInRound(oneByOne, 1, 'stark') / damageToHeroesInRound(base, 1, 'stark')).toBeCloseTo(1.5, 5);
  });
});

describe('Die Sturmzwillinge', () => {
  it('sind zwei Bosse mit Sturmbund, die gleichzeitig ihren Doppelzauber ankündigen', () => {
    expect(BLITZ.isBoss && DONNER.isBoss).toBe(true);
    expect(BLITZ.bond?.id).toBe('sturmbund');
    expect(DONNER.bond?.id).toBe('sturmbund');
    const heroes = makeGroup();
    const result = simulateBattle(heroes, [BLITZ, DONNER], new Random(8), { guestIds: heroes.map((hero) => hero.id) });
    const starts = result.events.filter((event) => event.type === 'mechanicStart');
    const firstRound = starts[0]?.round;
    expect(starts.filter((event) => event.round === firstRound).map((event) => event.actorId).sort()).toEqual(['blitz-0', 'donner-1']);
  });
});

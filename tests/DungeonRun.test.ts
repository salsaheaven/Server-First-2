// Tests für Ticket #13: ein Dungeon-Lauf (Begegnungen der Reihe nach).
// Diese Tests sind die Abnahme. Sie dürfen nicht geändert werden.
import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import type { ClassId, DungeonData, EnemyData } from '../src/core/types';
import { DUNGEONS, MOOSGROTTE } from '../src/data/dungeons';
import { Hero } from '../src/systems/Hero';
import { runDungeon } from '../src/systems/DungeonRun';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';

const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];

// Baut eine Gruppe auf Level 1 ohne Ausrüstung.
function makeGroup(): Hero[] {
  return START_GROUP.map((classId, index) => new Hero({ id: `held-${index}`, name: `Held ${index}`, classId, rarity: 'green' }));
}

// Testgegner: schwach (fällt sofort), unbesiegbar (alle Helden fallen) und ein Boss, der mitten im Kampf gewinnt.
const WEAK: EnemyData = { id: 'schwach', name: 'Schwach', isBoss: false, maxHealth: 1, power: 0, armor: 0, mechanics: [] };
const WEAK_BOSS: EnemyData = { ...WEAK, id: 'schwachboss', isBoss: true };
const DEADLY: EnemyData = { id: 'toedlich', name: 'Tödlich', isBoss: false, maxHealth: 1_000_000, power: 10_000, armor: 0, mechanics: [] };
const DEADLY_BOSS: EnemyData = { ...DEADLY, id: 'toedlichboss', isBoss: true, maxHealth: 2000 };

// Baut einen Testdungeon aus Begegnungen.
function makeDungeon(encounters: EnemyData[][]): DungeonData {
  return { id: 'test', name: 'Testgrotte', minLevel: 1, maxLevel: 5, encounters, chestItemLevel: 5, xpPerEncounter: 40, xpBossBonus: 25 };
}

describe('runDungeon', () => {
  it('kämpft alle Begegnungen und legt den Boss', () => {
    const result = runDungeon(makeGroup(), makeDungeon([[WEAK, WEAK], [WEAK], [WEAK_BOSS]]), new Random(1));
    expect(result.dungeonId).toBe('test');
    expect(result.battles.length).toBe(3);
    expect(result.battles.every((battle) => battle.won)).toBe(true);
    expect(result.encountersWon).toBe(3);
    expect(result.bossDefeated).toBe(true);
    expect(result.bossHealthPercent).toBe(0);
    expect(result.xpPerHero).toBe(3 * 40 + 25);
  });

  it('hört nach dem ersten verlorenen Kampf auf', () => {
    const result = runDungeon(makeGroup(), makeDungeon([[WEAK], [DEADLY], [WEAK_BOSS]]), new Random(1));
    expect(result.battles.length).toBe(2);
    expect(result.battles[0]?.won).toBe(true);
    expect(result.battles[1]?.won).toBe(false);
    expect(result.encountersWon).toBe(1);
    expect(result.bossDefeated).toBe(false);
    expect(result.bossHealthPercent).toBe(100);
    expect(result.xpPerHero).toBe(40);
  });

  it('gibt keine EP, wenn schon der erste Kampf verloren geht', () => {
    const result = runDungeon(makeGroup(), makeDungeon([[DEADLY], [WEAK_BOSS]]), new Random(1));
    expect(result.battles.length).toBe(1);
    expect(result.encountersWon).toBe(0);
    expect(result.xpPerHero).toBe(0);
    expect(result.bossHealthPercent).toBe(100);
  });

  it('übernimmt beim verlorenen Boss-Kampf dessen übriges Leben', () => {
    const result = runDungeon(makeGroup(), makeDungeon([[WEAK], [DEADLY_BOSS]]), new Random(1));
    const bossBattle = result.battles[1];
    expect(bossBattle?.won).toBe(false);
    expect(result.bossDefeated).toBe(false);
    expect(result.bossHealthPercent).toBe(bossBattle?.bossHealthPercent);
    expect(result.bossHealthPercent).toBeGreaterThan(0);
    expect(result.bossHealthPercent).toBeLessThan(100);
    expect(result.xpPerHero).toBe(40);
  });

  it('beginnt jeden Kampf mit vollem Leben: gleiche Kämpfe wie einzeln simuliert', () => {
    const dungeon = makeDungeon([[WEAK], [DEADLY_BOSS]]);
    const result = runDungeon(makeGroup(), dungeon, new Random(5));
    const random = new Random(5);
    const first = simulateBattle(makeGroup(), [WEAK], random);
    const second = simulateBattle(makeGroup(), [DEADLY_BOSS], random);
    expect(result.battles).toEqual([first, second]);
  });

  it('verändert die Helden nicht', () => {
    const heroes = makeGroup();
    runDungeon(heroes, makeDungeon([[WEAK], [WEAK_BOSS]]), new Random(1));
    for (const hero of heroes) {
      expect(hero.getLevel()).toBe(1);
      expect(hero.getXp()).toBe(0);
    }
  });

  it('liefert mit demselben Startwert dasselbe Ergebnis in der Moosgrotte', () => {
    const first = runDungeon(makeGroup(), MOOSGROTTE, new Random(42));
    const second = runDungeon(makeGroup(), MOOSGROTTE, new Random(42));
    expect(first).toEqual(second);
    expect(first.battles.length).toBeGreaterThanOrEqual(1);
  });
});

describe('MOOSGROTTE', () => {
  it('hat Pilzlinge, Sporenwirker und Morla als Boss am Ende', () => {
    expect(MOOSGROTTE.encounters.map((encounter) => encounter.map((enemy) => enemy.id))).toEqual([
      ['pilzling', 'pilzling', 'pilzling'],
      ['sporenwirker', 'sporenwirker'],
      ['morla'],
    ]);
    const bosses = MOOSGROTTE.encounters.map((encounter) => encounter.some((enemy) => enemy.isBoss));
    expect(bosses).toEqual([false, false, true]);
  });

  it('gibt für einen vollen Lauf 200 EP und steht in der Liste aller Dungeons', () => {
    expect(3 * MOOSGROTTE.xpPerEncounter + MOOSGROTTE.xpBossBonus).toBe(200);
    expect(DUNGEONS[0]).toBe(MOOSGROTTE);
  });
});

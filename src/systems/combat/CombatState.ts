// Zustand der Kämpfer während eines Kampfes.
// Hier stehen nur Daten und kleine Hilfsfunktionen, keine Kampfregeln.

import type { CombatStats, EnemyData, MechanicData } from '../../core/types';
import type { Random } from '../../core/Random';
import type { Hero } from '../Hero';

// Heilung über Zeit: heilt am Anfang der nächsten Runden noch einmal.
export interface HealOverTime {
  amount: number;         // so viel wird pro Runde geheilt
  remainingTicks: number; // so viele Runden noch
  casterId: string;       // wer die Heilung gewirkt hat
}

// Ein Fluch auf einem Helden: Schaden am Anfang jeder Runde.
export interface Curse {
  damagePerTick: number;
  remainingTicks: number;
  sourceId: string; // welcher Gegner den Fluch gewirkt hat
}

// Ein Held im Kampf.
export interface HeroState {
  hero: Hero;
  id: string;
  stats: CombatStats;
  health: number;
  shieldRemaining: number; // so viele Gegner-Phasen ist der Schild noch aktiv
  shieldPower: number;     // Anteil weniger Schaden (0.4 = 40 %)
  lastUsedRound: Map<string, number>; // Fähigkeits-id -> Runde der letzten Nutzung
  healOverTime: HealOverTime[];
  curses: Curse[];
}

// Ein Gegner im Kampf.
export interface EnemyState {
  id: string;
  data: EnemyData;
  health: number;
  pendingMechanic: MechanicData | null; // angekündigt, wirkt in dieser Runde
  pendingCountered: boolean;            // wurde die angekündigte Mechanik schon verhindert?
  armorBreakUntilRound: number;         // bis zu dieser Runde nimmt der Gegner weniger Schaden
  armorBreakPower: number;
  rageUntilRound: number;               // bis zu dieser Runde macht der Gegner mehr Schaden
  ragePower: number;
}

// Zählt, wie oft Mechaniken verhindert wurden bzw. gewirkt haben.
export interface MechanicCounters {
  countered: number;
  hit: number;
}

// Baut den Kampfzustand eines Helden.
export function createHeroState(hero: Hero): HeroState {
  const stats = hero.getStats();
  return {
    hero,
    id: hero.id,
    stats,
    health: stats.maxHealth,
    shieldRemaining: 0,
    shieldPower: 0,
    lastUsedRound: new Map(),
    healOverTime: [],
    curses: [],
  };
}

// Baut den Kampfzustand eines Gegners. Die id bekommt die Position angehängt.
export function createEnemyState(data: EnemyData, index: number): EnemyState {
  return {
    id: `${data.id}-${index}`,
    data,
    health: data.maxHealth,
    pendingMechanic: null,
    pendingCountered: false,
    armorBreakUntilRound: 0,
    armorBreakPower: 0,
    rageUntilRound: 0,
    ragePower: 0,
  };
}

// Ist der Held noch am Leben?
export function isHeroAlive(hero: HeroState): boolean {
  return hero.health > 0;
}

// Ist der Gegner noch am Leben?
export function isEnemyAlive(enemy: EnemyState): boolean {
  return enemy.health > 0;
}

// Alle lebenden Helden in Listenreihenfolge.
export function livingHeroes(heroes: readonly HeroState[]): HeroState[] {
  return heroes.filter(isHeroAlive);
}

// Alle lebenden Gegner in Listenreihenfolge.
export function livingEnemies(enemies: readonly EnemyState[]): EnemyState[] {
  return enemies.filter(isEnemyAlive);
}

// Anteil des Lebens (0 bis 1).
export function healthFraction(hero: HeroState): number {
  if (hero.stats.maxHealth <= 0) {
    return 0;
  }
  return hero.health / hero.stats.maxHealth;
}

// Sind alle Helden tot?
export function allHeroesDead(heroes: readonly HeroState[]): boolean {
  return heroes.every((hero) => !isHeroAlive(hero));
}

// Sind alle Gegner tot?
export function allEnemiesDead(enemies: readonly EnemyState[]): boolean {
  return enemies.every((enemy) => !isEnemyAlive(enemy));
}

// Der lebende Gegner mit dem wenigsten aktuellen Leben (bei Gleichstand der erste).
export function chooseEnemyTarget(enemies: readonly EnemyState[]): EnemyState | undefined {
  let target: EnemyState | undefined;
  for (const enemy of enemies) {
    if (!isEnemyAlive(enemy)) {
      continue;
    }
    if (target === undefined || enemy.health < target.health) {
      target = enemy;
    }
  }
  return target;
}

// Der lebende Held mit dem geringsten Lebensanteil (bei Gleichstand der erste).
export function chooseAllyTarget(heroes: readonly HeroState[]): HeroState | undefined {
  let target: HeroState | undefined;
  for (const hero of heroes) {
    if (!isHeroAlive(hero)) {
      continue;
    }
    if (target === undefined || healthFraction(hero) < healthFraction(target)) {
      target = hero;
    }
  }
  return target;
}

// Das Ziel eines Gegner-Angriffs: der erste lebende Tank, sonst ein zufälliger lebender Held.
export function chooseEnemyAttackTarget(
  heroes: readonly HeroState[],
  random: Random,
): HeroState | undefined {
  const living = livingHeroes(heroes);
  if (living.length === 0) {
    return undefined;
  }
  const tank = living.find((hero) => hero.hero.getClass().role === 'tank');
  if (tank !== undefined) {
    return tank;
  }
  return random.pick(living);
}

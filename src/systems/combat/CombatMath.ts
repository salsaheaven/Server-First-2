// Rechenwege für Schaden und Heilung im Kampf.
// Alle Zahlen kommen aus src/data/combatRules.ts.

import type { AbilityData, MechanicData } from '../../core/types';
import type { Random } from '../../core/Random';
import { COMBAT_RULES } from '../../data/combatRules';
import type { EnemyState, HeroState } from './CombatState';

// Rüstung verringert Schaden: 1 − Rüstung / (Rüstung + armorConstant).
export function armorFactor(armor: number): number {
  return 1 - armor / (armor + COMBAT_RULES.armorConstant);
}

// Schaden eines Helden mit einer Fähigkeit gegen einen Gegner.
export function calculateHeroDamage(
  attacker: HeroState,
  ability: AbilityData,
  target: EnemyState,
  round: number,
  random: Random,
): number {
  let damage = attacker.stats.power * ability.power;
  if (random.chance(attacker.stats.critChance)) {
    damage *= COMBAT_RULES.critMultiplier;
  }
  damage *= armorFactor(target.data.armor);
  if (round <= target.armorBreakUntilRound) {
    damage *= 1 - target.armorBreakPower;
  }
  return damage;
}

// Schaden eines normalen Gegner-Angriffs.
export function calculateEnemyAttackDamage(
  enemy: EnemyState,
  target: HeroState,
  round: number,
): number {
  let damage = enemy.data.power * COMBAT_RULES.enemyAttackPower;
  if (round <= enemy.rageUntilRound) {
    damage *= 1 + enemy.ragePower;
  }
  damage *= armorFactor(target.stats.armor);
  if (target.shieldRemaining > 0) {
    damage *= 1 - target.shieldPower;
  }
  return damage;
}

// Schaden einer Mechanik (z.B. Unterbrechen) an einem Helden.
export function calculateMechanicDamage(
  enemy: EnemyState,
  mechanic: MechanicData,
  target: HeroState,
  round: number,
): number {
  let damage = enemy.data.power * mechanic.power;
  if (round <= enemy.rageUntilRound) {
    damage *= 1 + enemy.ragePower;
  }
  damage *= armorFactor(target.stats.armor);
  if (target.shieldRemaining > 0) {
    damage *= 1 - target.shieldPower;
  }
  return damage;
}

// Heilung eines Helden mit einer Fähigkeit (kann kritisch sein).
export function calculateHeal(healer: HeroState, ability: AbilityData, random: Random): number {
  let heal = healer.stats.power * ability.power;
  if (random.chance(healer.stats.critChance)) {
    heal *= COMBAT_RULES.critMultiplier;
  }
  return heal;
}

// Zieht Leben ab und gibt den tatsächlich verursachten Schaden zurück.
export function applyDamageToHero(hero: HeroState, amount: number): number {
  if (hero.health <= 0) {
    return 0;
  }
  const actual = Math.min(amount, hero.health);
  hero.health -= actual;
  if (hero.health < 0) {
    hero.health = 0;
  }
  return actual;
}

// Zieht Leben eines Gegners ab und gibt den tatsächlich verursachten Schaden zurück.
export function applyDamageToEnemy(enemy: EnemyState, amount: number): number {
  if (enemy.health <= 0) {
    return 0;
  }
  const actual = Math.min(amount, enemy.health);
  enemy.health -= actual;
  if (enemy.health < 0) {
    enemy.health = 0;
  }
  return actual;
}

// Heilt einen Helden, höchstens bis zum vollen Leben.
// Gibt nur das tatsächlich geheilte Leben zurück.
export function applyHealToHero(hero: HeroState, amount: number): number {
  if (hero.health <= 0) {
    return 0;
  }
  const missing = hero.stats.maxHealth - hero.health;
  const actual = Math.min(amount, missing);
  hero.health += actual;
  return actual;
}

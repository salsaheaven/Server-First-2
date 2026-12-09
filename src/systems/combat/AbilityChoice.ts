// Entscheidet, welche Fähigkeit ein Held in einer Runde nutzt.
// Reihenfolge laut Ticket: erst Konter, dann starke Fähigkeit, sonst Grundfähigkeit.

import type { AbilityData, MechanicData } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { EnemyState, HeroState } from './CombatState';
import { healthFraction, livingHeroes } from './CombatState';

// Die gewählte Fähigkeit und, falls gekontert wird, der Gegner samt Mechanik.
export interface AbilityChoice {
  ability: AbilityData;
  counterTarget?: EnemyState;
  counterMechanic?: MechanicData;
}

// Wählt die Fähigkeit für einen Helden.
export function chooseAbility(
  hero: HeroState,
  heroes: readonly HeroState[],
  enemies: readonly EnemyState[],
  round: number,
): AbilityChoice {
  const classData = hero.hero.getClass();
  const [basic, strong, counter] = classData.abilities;

  // 1. Konter: passt eine angekündigte Mechanik zum Konter des Helden?
  if (isReady(hero, counter, round)) {
    const target = enemies.find(
      (enemy) =>
        enemy.health > 0 &&
        enemy.pendingMechanic !== null &&
        !enemy.pendingCountered &&
        enemy.pendingMechanic.counter === classData.counter,
    );
    if (target !== undefined) {
      return {
        ability: counter,
        counterTarget: target,
        counterMechanic: target.pendingMechanic ?? undefined,
      };
    }
  }

  // 2. Starke Fähigkeit, wenn sie sinnvoll ist.
  if (isReady(hero, strong, round) && isStrongSensible(hero, strong, heroes)) {
    return { ability: strong };
  }

  // 3. Sonst die Grundfähigkeit.
  return { ability: basic };
}

// Ist die Fähigkeit in dieser Runde bereit?
// Nach Benutzung in Runde r ist sie ab Runde r + cooldown wieder bereit.
function isReady(hero: HeroState, ability: AbilityData, round: number): boolean {
  const lastUsed = hero.lastUsedRound.get(ability.id);
  if (lastUsed === undefined) {
    return true;
  }
  return round >= lastUsed + ability.cooldown;
}

// Ist die starke Fähigkeit gerade sinnvoll?
function isStrongSensible(
  hero: HeroState,
  ability: AbilityData,
  heroes: readonly HeroState[],
): boolean {
  if (ability.effect === 'damage') {
    return true;
  }
  if (ability.effect === 'shield') {
    return healthFraction(hero) < COMBAT_RULES.tankShieldBelowHealth;
  }
  if (ability.effect === 'heal') {
    if (ability.target === 'allAllies') {
      const lowAllies = livingHeroes(heroes).filter(
        (ally) => healthFraction(ally) < COMBAT_RULES.groupHealBelowHealth,
      );
      return lowAllies.length >= COMBAT_RULES.groupHealMinAllies;
    }
    if (ability.target === 'self') {
      return healthFraction(hero) < COMBAT_RULES.selfHealBelowHealth;
    }
    // Heilung auf einen einzelnen Verbündeten ist immer sinnvoll.
    return true;
  }
  return false;
}

// Die Aktionen im Kampf: was ein Held und was ein Gegner in seiner Phase tut.
// Hier werden Ereignisse geschrieben und Schaden bzw. Heilung angewendet.

import type { AbilityData, BattleEvent, MechanicData } from '../../core/types';
import type { Random } from '../../core/Random';
import { chooseAbility } from './AbilityChoice';
import {
  applyDamageToEnemy,
  applyDamageToHero,
  applyHealToHero,
  calculateEnemyAttackDamage,
  calculateHeal,
  calculateHeroDamage,
  calculateMechanicDamage,
} from './CombatMath';
import type { EnemyState, HeroState, MechanicCounters } from './CombatState';
import {
  chooseAllyTarget,
  chooseEnemyAttackTarget,
  chooseEnemyTarget,
  livingEnemies,
  livingHeroes,
} from './CombatState';

// Ein Held nutzt seine Fähigkeit.
export function actHero(
  hero: HeroState,
  heroes: readonly HeroState[],
  enemies: readonly EnemyState[],
  round: number,
  random: Random,
  events: BattleEvent[],
  damageByHero: Record<string, number>,
  healingByHero: Record<string, number>,
  counters: MechanicCounters,
): void {
  const choice = chooseAbility(hero, heroes, enemies, round);
  const ability = choice.ability;

  events.push({ round, type: 'ability', actorId: hero.id, abilityId: ability.id });

  // Wurde eine Mechanik gekontert, ist sie damit verhindert.
  if (choice.counterTarget !== undefined) {
    choice.counterTarget.pendingCountered = true;
    events.push({
      round,
      type: 'mechanicCountered',
      actorId: hero.id,
      targetId: choice.counterTarget.id,
      abilityId: choice.counterMechanic?.id,
      counter: ability.counter,
    });
    counters.countered += 1;
  }

  applyAbility(hero, ability, heroes, enemies, round, random, events, damageByHero, healingByHero);
  hero.lastUsedRound.set(ability.id, round);
}

// Wendet die Wirkung einer Fähigkeit an (Schaden, Heilung oder Schild).
function applyAbility(
  hero: HeroState,
  ability: AbilityData,
  heroes: readonly HeroState[],
  enemies: readonly EnemyState[],
  round: number,
  random: Random,
  events: BattleEvent[],
  damageByHero: Record<string, number>,
  healingByHero: Record<string, number>,
): void {
  if (ability.effect === 'damage') {
    for (const target of chooseDamageTargets(ability, enemies)) {
      const damage = calculateHeroDamage(hero, ability, target, round, random);
      const actual = applyDamageToEnemy(target, damage);
      damageByHero[hero.id] = (damageByHero[hero.id] ?? 0) + actual;
      events.push({ round, type: 'damage', actorId: hero.id, targetId: target.id, amount: actual });
      if (target.health <= 0) {
        events.push({ round, type: 'death', actorId: hero.id, targetId: target.id });
      }
    }
    return;
  }

  if (ability.effect === 'heal') {
    for (const target of chooseHealTargets(ability, hero, heroes)) {
      const heal = calculateHeal(hero, ability, random);
      const actual = applyHealToHero(target, heal);
      healingByHero[hero.id] = (healingByHero[hero.id] ?? 0) + actual;
      events.push({ round, type: 'heal', actorId: hero.id, targetId: target.id, amount: actual });
      // Heilung über Zeit: sofort einmal, dann in den nächsten Runden noch einmal.
      if (ability.duration !== undefined && ability.duration > 1) {
        target.healOverTime.push({
          amount: heal,
          remainingTicks: ability.duration - 1,
          casterId: hero.id,
        });
      }
    }
    return;
  }

  // Schild: der Held selbst nimmt für einige Gegner-Phasen weniger Schaden.
  hero.shieldRemaining = ability.duration ?? 1;
  hero.shieldPower = ability.power;
}

// Ziele einer Schadensfähigkeit.
function chooseDamageTargets(
  ability: AbilityData,
  enemies: readonly EnemyState[],
): EnemyState[] {
  if (ability.target === 'allEnemies') {
    return livingEnemies(enemies);
  }
  if (ability.target === 'enemy') {
    const target = chooseEnemyTarget(enemies);
    return target === undefined ? [] : [target];
  }
  return [];
}

// Ziele einer Heilfähigkeit.
function chooseHealTargets(
  ability: AbilityData,
  hero: HeroState,
  heroes: readonly HeroState[],
): HeroState[] {
  if (ability.target === 'allAllies') {
    return livingHeroes(heroes);
  }
  if (ability.target === 'ally') {
    const target = chooseAllyTarget(heroes);
    return target === undefined ? [] : [target];
  }
  if (ability.target === 'self') {
    return hero.health > 0 ? [hero] : [];
  }
  return [];
}

// Ein Gegner handelt: Mechanik wirken lassen, neue Mechanik ankündigen oder angreifen.
export function actEnemy(
  enemy: EnemyState,
  heroes: readonly HeroState[],
  round: number,
  random: Random,
  events: BattleEvent[],
  counters: MechanicCounters,
): void {
  // 1. Eine angekündigte Mechanik wirkt jetzt (statt eines Angriffs).
  if (enemy.pendingMechanic !== null) {
    const mechanic = enemy.pendingMechanic;
    enemy.pendingMechanic = null;
    if (enemy.pendingCountered) {
      enemy.pendingCountered = false;
      return;
    }
    events.push({
      round,
      type: 'mechanicHit',
      actorId: enemy.id,
      abilityId: mechanic.id,
      counter: mechanic.counter,
    });
    counters.hit += 1;
    applyMechanic(enemy, mechanic, heroes, round, random, events);
    return;
  }

  // 2. Neue Mechanik ankündigen, wenn die Runde dran ist.
  const due = enemy.data.mechanics.find((mechanic) => round % mechanic.everyRounds === 0);
  if (due !== undefined) {
    enemy.pendingMechanic = due;
    enemy.pendingCountered = false;
    events.push({
      round,
      type: 'mechanicStart',
      actorId: enemy.id,
      abilityId: due.id,
      counter: due.counter,
    });
    return;
  }

  // 3. Sonst ein normaler Angriff.
  const target = chooseEnemyAttackTarget(heroes, random);
  if (target === undefined) {
    return;
  }
  const damage = calculateEnemyAttackDamage(enemy, target, round);
  const actual = applyDamageToHero(target, damage);
  events.push({ round, type: 'damage', actorId: enemy.id, targetId: target.id, amount: actual });
  if (target.health <= 0) {
    events.push({ round, type: 'death', actorId: enemy.id, targetId: target.id });
  }
}

// Wendet die Wirkung einer Mechanik an, wenn sie nicht verhindert wurde.
function applyMechanic(
  enemy: EnemyState,
  mechanic: MechanicData,
  heroes: readonly HeroState[],
  round: number,
  random: Random,
  events: BattleEvent[],
): void {
  if (mechanic.counter === 'interrupt') {
    // Großer Zauber: Schaden an allen Helden.
    for (const hero of heroes) {
      if (hero.health <= 0) {
        continue;
      }
      const damage = calculateMechanicDamage(enemy, mechanic, hero, round);
      const actual = applyDamageToHero(hero, damage);
      events.push({ round, type: 'damage', actorId: enemy.id, targetId: hero.id, amount: actual });
      if (hero.health <= 0) {
        events.push({ round, type: 'death', actorId: enemy.id, targetId: hero.id });
      }
    }
    return;
  }

  if (mechanic.counter === 'cleanse') {
    // Fluch: ein zufälliger Held nimmt einige Runden lang Schaden.
    const living = livingHeroes(heroes);
    if (living.length === 0) {
      return;
    }
    const target = random.pick(living);
    target.curses.push({
      damagePerTick: enemy.data.power * mechanic.power,
      remainingTicks: mechanic.duration ?? 1,
      sourceId: enemy.id,
    });
    return;
  }

  if (mechanic.counter === 'breakArmor') {
    // Panzer: der Gegner nimmt einige Runden lang weniger Schaden.
    enemy.armorBreakUntilRound = round + (mechanic.duration ?? 1);
    enemy.armorBreakPower = mechanic.power;
    return;
  }

  // Wutanfall: der Gegner macht einige Runden lang mehr Schaden.
  enemy.rageUntilRound = round + (mechanic.duration ?? 1);
  enemy.ragePower = mechanic.power;
}

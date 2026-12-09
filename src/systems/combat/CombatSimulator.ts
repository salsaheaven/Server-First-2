// Der Kampf-Simulator: spielt einen Kampf Runde für Runde durch.
// Er liefert das Ergebnis samt Ereignisliste (siehe Ticket #5 und src/core/types.ts).

import type { BattleEvent, BattleResult, EnemyData } from '../../core/types';
import type { Random } from '../../core/Random';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Hero } from '../Hero';
import { actEnemy, actHero } from './CombatActions';
import { applyDamageToHero, applyHealToHero } from './CombatMath';
import type { EnemyState, HeroState, MechanicCounters } from './CombatState';
import {
  allEnemiesDead,
  allHeroesDead,
  createEnemyState,
  createHeroState,
} from './CombatState';

// Spielt einen Kampf durch und gibt das Ergebnis zurück.
export function simulateBattle(
  heroes: readonly Hero[],
  enemies: readonly EnemyData[],
  random: Random,
): BattleResult {
  const heroStates = heroes.map(createHeroState);
  const enemyStates = enemies.map((enemy, index) => createEnemyState(enemy, index));
  const events: BattleEvent[] = [];
  const damageByHero = createEmptyRecord(heroStates);
  const healingByHero = createEmptyRecord(heroStates);
  const counters: MechanicCounters = { countered: 0, hit: 0 };

  let won = false;
  let rounds = 0;

  for (let round = 1; round <= COMBAT_RULES.maxRounds; round += 1) {
    rounds = round;

    // Anfang der Runde: Heilung über Zeit und Fluch-Schaden.
    processStartOfRound(heroStates, round, events, healingByHero);
    if (allHeroesDead(heroStates)) {
      won = false;
      break;
    }

    // Helden-Phase: alle lebenden Helden in Listenreihenfolge.
    for (const hero of heroStates) {
      if (hero.health <= 0) {
        continue;
      }
      if (allEnemiesDead(enemyStates)) {
        won = true;
        break;
      }
      actHero(hero, heroStates, enemyStates, round, random, events, damageByHero, healingByHero, counters);
      if (allEnemiesDead(enemyStates)) {
        won = true;
        break;
      }
    }
    if (won) {
      break;
    }
    if (allHeroesDead(heroStates)) {
      won = false;
      break;
    }

    // Gegner-Phase: alle lebenden Gegner in Listenreihenfolge.
    for (const enemy of enemyStates) {
      if (enemy.health <= 0) {
        continue;
      }
      if (allHeroesDead(heroStates)) {
        won = false;
        break;
      }
      actEnemy(enemy, heroStates, round, random, events, counters);
      if (allHeroesDead(heroStates)) {
        won = false;
        break;
      }
    }
    if (allHeroesDead(heroStates)) {
      won = false;
      break;
    }

    // Schilde halten nur für die Gegner-Phasen dieser Runde.
    for (const hero of heroStates) {
      if (hero.shieldRemaining > 0) {
        hero.shieldRemaining -= 1;
      }
    }
  }

  return buildResult(won, rounds, heroStates, enemyStates, events, damageByHero, healingByHero, counters);
}

// Verarbeitet den Anfang einer Runde: Heilung über Zeit und Fluch-Schaden.
function processStartOfRound(
  heroes: readonly HeroState[],
  round: number,
  events: BattleEvent[],
  healingByHero: Record<string, number>,
): void {
  for (const hero of heroes) {
    if (hero.health <= 0) {
      continue;
    }

    // Heilung über Zeit.
    for (const hot of hero.healOverTime) {
      if (hot.remainingTicks <= 0) {
        continue;
      }
      const actual = applyHealToHero(hero, hot.amount);
      healingByHero[hot.casterId] = (healingByHero[hot.casterId] ?? 0) + actual;
      events.push({ round, type: 'heal', actorId: hot.casterId, targetId: hero.id, amount: actual });
      hot.remainingTicks -= 1;
    }
    hero.healOverTime = hero.healOverTime.filter((hot) => hot.remainingTicks > 0);

    // Fluch-Schaden.
    for (const curse of hero.curses) {
      if (hero.health <= 0) {
        break;
      }
      if (curse.remainingTicks <= 0) {
        continue;
      }
      const actual = applyDamageToHero(hero, curse.damagePerTick);
      events.push({ round, type: 'damage', actorId: curse.sourceId, targetId: hero.id, amount: actual });
      if (hero.health <= 0) {
        events.push({ round, type: 'death', actorId: curse.sourceId, targetId: hero.id });
      }
      curse.remainingTicks -= 1;
    }
    hero.curses = hero.curses.filter((curse) => curse.remainingTicks > 0);
  }
}

// Baut das Endergebnis aus dem Kampfzustand.
function buildResult(
  won: boolean,
  rounds: number,
  heroes: readonly HeroState[],
  enemies: readonly EnemyState[],
  events: BattleEvent[],
  damageByHero: Record<string, number>,
  healingByHero: Record<string, number>,
  counters: MechanicCounters,
): BattleResult {
  return {
    won,
    rounds,
    bossHealthPercent: calculateBossHealthPercent(enemies),
    survivorIds: heroes.filter((hero) => hero.health > 0).map((hero) => hero.id),
    damageByHero: roundRecord(damageByHero),
    healingByHero: roundRecord(healingByHero),
    mechanicsCountered: counters.countered,
    mechanicsHit: counters.hit,
    events,
  };
}

// Übriges Leben des Bosses in Prozent (abgerundet).
// Gibt es keinen Boss, zählt das Leben aller Gegner zusammen.
function calculateBossHealthPercent(enemies: readonly EnemyState[]): number {
  const boss = enemies.find((enemy) => enemy.data.isBoss);
  if (boss !== undefined) {
    return Math.floor((boss.health / boss.data.maxHealth) * 100);
  }
  const totalMaxHealth = enemies.reduce((total, enemy) => total + enemy.data.maxHealth, 0);
  if (totalMaxHealth <= 0) {
    return 0;
  }
  const totalHealth = enemies.reduce((total, enemy) => total + enemy.health, 0);
  return Math.floor((totalHealth / totalMaxHealth) * 100);
}

// Legt für jeden Helden einen Zähler mit 0 an.
function createEmptyRecord(heroes: readonly HeroState[]): Record<string, number> {
  const record: Record<string, number> = {};
  for (const hero of heroes) {
    record[hero.id] = 0;
  }
  return record;
}

// Rundet alle Werte eines Zählers auf ganze Zahlen.
function roundRecord(record: Record<string, number>): Record<string, number> {
  const rounded: Record<string, number> = {};
  for (const [key, value] of Object.entries(record)) {
    rounded[key] = Math.round(value);
  }
  return rounded;
}

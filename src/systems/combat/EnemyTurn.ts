// EnemyTurn: was ein Gegner in seinem Zug tut.
// Reihenfolge: eine angekündigte Mechanik wirken lassen, sonst eine fällige Mechanik ankündigen, sonst angreifen.

import type { MechanicData } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Battle } from './Battle';
import type { Combatant } from './Combatant';

// Lässt einen Gegner handeln.
export function takeEnemyTurn(battle: Battle, enemy: Combatant): void {
  // 1. Wurde letzte Runde eine Mechanik angekündigt und nicht verhindert, wirkt sie jetzt.
  if (enemy.casting !== undefined) {
    const mechanic = enemy.casting;
    enemy.casting = undefined;
    battle.recordHit(enemy, mechanic.counter);
    applyMechanic(battle, enemy, mechanic);
    return;
  }

  // 2. Ist in dieser Runde eine Mechanik fällig, wird sie angekündigt (wirkt nächste Runde).
  const due = enemy.mechanics.find((mechanic) => battle.round % mechanic.everyRounds === 0);
  if (due !== undefined) {
    enemy.casting = due;
    battle.log({ type: 'mechanicStart', actorId: enemy.id, abilityId: due.id, counter: due.counter });
    return;
  }

  // 3. Sonst ein normaler Angriff: auf den ersten lebenden Tank, sonst auf einen zufälligen Helden.
  const target = chooseAttackTarget(battle);
  if (target !== undefined) {
    const rageFactor = enemy.rage?.value ?? 1;
    battle.dealDamage(enemy, target, enemy.effectivePower() * COMBAT_RULES.enemyAttackPower * rageFactor);
  }
}

// Ziel eines normalen Angriffs.
function chooseAttackTarget(battle: Battle): Combatant | undefined {
  const living = battle.livingHeroes();
  const tank = living.find((hero) => hero.role === 'tank');
  if (tank !== undefined) {
    return tank;
  }
  return living.length > 0 ? battle.random.pick(living) : undefined;
}

// Die Wirkung einer nicht verhinderten Mechanik (siehe MechanicData in src/core/types.ts).
function applyMechanic(battle: Battle, enemy: Combatant, mechanic: MechanicData): void {
  const duration = mechanic.duration ?? 1;
  const power = mechanic.power * battle.softenFactor(mechanic.id);  // eine Boss-Taktik kann die Mechanik schwächen
  switch (mechanic.counter) {
    case 'interrupt':
      // Großer Zauber: Schaden an allen lebenden Helden.
      for (const hero of battle.livingHeroes()) {
        battle.dealDamage(enemy, hero, enemy.effectivePower() * power);
      }
      break;
    case 'cleanse': {
      // Fluch: ein zufälliger Held nimmt ab der nächsten Runde Schaden über Zeit.
      const living = battle.livingHeroes();
      if (living.length > 0) {
        battle.random.pick(living).curses.push({ amount: enemy.effectivePower() * power, roundsLeft: duration, sourceId: enemy.id });
      }
      break;
    }
    case 'breakArmor':
      // Panzer: der Gegner nimmt weniger Schaden.
      enemy.armorBuff = { value: power, roundsLeft: duration };
      break;
    case 'calm':
      // Wutanfall: der Gegner macht mehr Schaden.
      enemy.rage = { value: 1 + power, roundsLeft: duration };
      break;
  }
}

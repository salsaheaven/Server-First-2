// HeroTurn: was ein Held in seinem Zug tut.
// Erst wird entschieden, welche Fähigkeit sinnvoll ist (Konter vor starker vor Grundfähigkeit),
// dann wird sie auf die passenden Ziele angewendet.

import type { AbilityData } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Battle } from './Battle';
import type { Combatant } from './Combatant';

// Lässt einen Helden handeln.
export function takeHeroTurn(battle: Battle, hero: Combatant): void {
  const [basic, strong, counter] = hero.abilities;
  if (basic === undefined || strong === undefined || counter === undefined) {
    throw new Error(`Held ${hero.id} hat nicht genau 3 Fähigkeiten.`);
  }

  // 1. Konter: Gibt es eine angekündigte Mechanik, die dieser Held verhindern kann?
  const caster = findCounterableCaster(battle, hero, counter);
  if (caster !== undefined && caster.casting !== undefined) {
    const mechanic = caster.casting;
    caster.casting = undefined;
    useAbility(battle, hero, counter);
    battle.recordCountered(hero, caster, mechanic.counter);
    return;
  }

  // 2. Starke Fähigkeit, wenn sie bereit und gerade sinnvoll ist. 3. Sonst die Grundfähigkeit.
  if (hero.isReady(strong, battle.round) && isUseful(battle, hero, strong)) {
    useAbility(battle, hero, strong);
  } else {
    useAbility(battle, hero, basic);
  }
}

// Sucht einen lebenden Gegner, der gerade eine Mechanik ankündigt, die zum Konter des Helden passt.
// Gast-Spieler kontern nie.
function findCounterableCaster(battle: Battle, hero: Combatant, counter: AbilityData): Combatant | undefined {
  if (hero.isGuest || counter.counter === undefined || !hero.isReady(counter, battle.round)) {
    return undefined;
  }
  return battle.livingEnemies().find((enemy) => enemy.casting?.counter === counter.counter);
}

// Ist die starke Fähigkeit gerade sinnvoll? (Regeln aus COMBAT_RULES)
function isUseful(battle: Battle, hero: Combatant, ability: AbilityData): boolean {
  if (ability.effect === 'damage') {
    return true;
  }
  if (ability.effect === 'shield') {
    return hero.healthFraction() < COMBAT_RULES.tankShieldBelowHealth;
  }
  if (ability.target === 'self') {
    return hero.healthFraction() < COMBAT_RULES.selfHealBelowHealth;
  }
  if (ability.target === 'allAllies') {
    const hurt = battle.livingHeroes().filter((ally) => ally.healthFraction() < COMBAT_RULES.groupHealBelowHealth);
    return hurt.length >= COMBAT_RULES.groupHealMinAllies;
  }
  return true;
}

// Wendet eine Fähigkeit an: Abklingzeit starten, Ereignis schreiben, Wirkung auf alle Ziele.
function useAbility(battle: Battle, hero: Combatant, ability: AbilityData): void {
  hero.startCooldown(ability, battle.round);
  battle.log({ type: 'ability', actorId: hero.id, abilityId: ability.id });

  const crit = battle.rollCrit(hero);
  const amount = hero.power * ability.power * crit;

  for (const target of chooseTargets(battle, hero, ability)) {
    if (ability.effect === 'damage') {
      battle.dealDamage(hero, target, amount);
    } else if (ability.effect === 'heal') {
      battle.heal(hero, target, amount);
      if (ability.duration !== undefined && ability.duration > 1) {
        target.healOverTime.push({ amount, roundsLeft: ability.duration - 1, sourceId: hero.id });
      }
    } else {
      target.shield = { value: ability.power, roundsLeft: ability.duration ?? 1 };
    }
  }
}

// Wählt die Ziele einer Fähigkeit nach ihrem target-Feld.
function chooseTargets(battle: Battle, hero: Combatant, ability: AbilityData): Combatant[] {
  switch (ability.target) {
    case 'self':
      return [hero];
    case 'allAllies':
      return battle.livingHeroes();
    case 'allEnemies':
      return battle.livingEnemies();
    case 'ally':
      return lowest(battle.livingHeroes(), (ally) => ally.healthFraction());
    case 'enemy':
      return lowest(battle.livingEnemies(), (enemy) => enemy.health);
  }
}

// Liefert den Kämpfer mit dem kleinsten Wert (als Liste mit einem Eintrag, leer wenn niemand da ist).
function lowest(list: Combatant[], value: (combatant: Combatant) => number): Combatant[] {
  let best: Combatant | undefined;
  for (const combatant of list) {
    if (best === undefined || value(combatant) < value(best)) {
      best = combatant;
    }
  }
  return best === undefined ? [] : [best];
}

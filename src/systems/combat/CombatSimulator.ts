// CombatSimulator: spielt einen Kampf Runde für Runde durch (KONZEPT.md, Abschnitt 4 und 7).
// Ablauf einer Runde: Wirkungen über Zeit → alle Helden handeln → alle Gegner handeln → Laufzeiten herunterzählen.
// Der Kampf endet, sobald eine Seite komplett tot ist, spätestens nach COMBAT_RULES.maxRounds (dann verloren).

import type { Random } from '../../core/Random';
import type { BattleFighter, BattleOptions, BattleResult, EnemyData } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Hero } from '../Hero';
import { Battle } from './Battle';
import { Combatant } from './Combatant';
import { takeEnemyTurn } from './EnemyTurn';
import { takeHeroTurn } from './HeroTurn';

// Simuliert einen Kampf der Helden gegen die Gegner und liefert das Ergebnis.
// options: welche Helden Gast-Spieler sind und welche Boss-Taktik gilt (beides freiwillig).
export function simulateBattle(
  heroes: readonly Hero[], enemies: readonly EnemyData[], random: Random, options: BattleOptions = {},
): BattleResult {
  const guestIds = options.guestIds ?? [];
  const heroCombatants = heroes.map((hero) => Combatant.fromHero(hero, guestIds.includes(hero.id)));
  const enemyCombatants = enemies.map((enemy, position) => Combatant.fromEnemy(enemy, position));
  const battle = new Battle(heroCombatants, enemyCombatants, random, options.tactic);

  // Die Kämpfer so festhalten, wie sie zu Beginn waren (die Helden können danach aufsteigen).
  const fighters: BattleFighter[] = [
    ...heroes.map((hero, index) => ({
      id: hero.id, name: hero.name, isHero: true, maxHealth: heroCombatants[index]?.maxHealth ?? 0, classId: hero.classId,
    })),
    ...enemies.map((enemy, position) => ({
      id: enemyCombatants[position]?.id ?? enemy.id, name: enemy.name, isHero: false,
      maxHealth: enemyCombatants[position]?.maxHealth ?? enemy.maxHealth, enemyId: enemy.id,
    })),
  ];

  while (battle.round < COMBAT_RULES.maxRounds && !battle.isDecided()) {
    battle.round += 1;
    playRound(battle);
  }
  return buildResult(battle, fighters);
}

// Spielt eine Runde. Nach jedem Zug wird geprüft, ob der Kampf schon entschieden ist.
function playRound(battle: Battle): void {
  applyOverTimeEffects(battle);
  for (const hero of battle.heroes) {
    if (battle.isDecided()) return;
    if (hero.isAlive()) takeHeroTurn(battle, hero);
  }
  for (const enemy of battle.enemies) {
    if (battle.isDecided()) return;
    if (enemy.isAlive()) takeEnemyTurn(battle, enemy);
  }
  countDownTimedEffects(battle);
}

// Zu Beginn der Runde: Heilung über Zeit und Fluch-Schaden bei allen lebenden Helden.
function applyOverTimeEffects(battle: Battle): void {
  for (const hero of battle.livingHeroes()) {
    for (const effect of hero.healOverTime) {
      const healer = battle.heroes.find((entry) => entry.id === effect.sourceId) ?? hero;
      battle.heal(healer, hero, effect.amount);
      effect.roundsLeft -= 1;
    }
    for (const curse of hero.curses) {
      const enemy = battle.enemies.find((entry) => entry.id === curse.sourceId) ?? hero;
      battle.dealDamage(enemy, hero, curse.amount, true);
      curse.roundsLeft -= 1;
    }
    hero.healOverTime = hero.healOverTime.filter((effect) => effect.roundsLeft > 0);
    hero.curses = hero.curses.filter((curse) => curse.roundsLeft > 0);
  }
}

// Am Ende der Runde (nach der Gegner-Phase): Schild, Panzer und Wutanfall laufen eine Runde ab.
function countDownTimedEffects(battle: Battle): void {
  for (const combatant of [...battle.heroes, ...battle.enemies]) {
    if (combatant.shield && --combatant.shield.roundsLeft <= 0) combatant.shield = undefined;
    if (combatant.armorBuff && --combatant.armorBuff.roundsLeft <= 0) combatant.armorBuff = undefined;
    if (combatant.rage && --combatant.rage.roundsLeft <= 0) combatant.rage = undefined;
  }
}

// Baut das Ergebnis aus dem Endzustand des Kampfes.
function buildResult(battle: Battle, fighters: BattleFighter[]): BattleResult {
  const bosses = battle.enemies.filter((enemy) => enemy.isBoss);
  const measured = bosses.length > 0 ? bosses : battle.enemies;
  const health = measured.reduce((total, enemy) => total + enemy.health, 0);
  const maxHealth = measured.reduce((total, enemy) => total + enemy.maxHealth, 0);

  return {
    won: battle.livingEnemies().length === 0,
    rounds: battle.round,
    bossHealthPercent: Math.floor((health / maxHealth) * 100),
    survivorIds: battle.livingHeroes().map((hero) => hero.id),
    damageByHero: roundValues(battle.damageByHero),
    healingByHero: roundValues(battle.healingByHero),
    mechanicsCountered: battle.mechanicsCountered,
    mechanicsHit: battle.mechanicsHit,
    events: battle.events,
    fighters,
  };
}

// Rundet alle Werte eines Objekts auf ganze Zahlen.
function roundValues(values: Record<string, number>): Record<string, number> {
  const rounded: Record<string, number> = {};
  for (const [key, value] of Object.entries(values)) {
    rounded[key] = Math.round(value);
  }
  return rounded;
}

// Battle: der Zustand eines laufenden Kampfes und die Grundregeln für Schaden und Heilung.
// Alle Änderungen am Leben laufen über diese Klasse, damit jedes Ereignis protokolliert wird.

import type { Random } from '../../core/Random';
import type { BattleEvent, CounterId, TacticData } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Combatant } from './Combatant';

export class Battle {
  readonly heroes: Combatant[];
  readonly enemies: Combatant[];
  readonly random: Random;
  readonly tactic: TacticData | undefined;
  readonly events: BattleEvent[] = [];
  readonly damageByHero: Record<string, number> = {};
  readonly healingByHero: Record<string, number> = {};
  round = 0;
  mechanicsCountered = 0;
  mechanicsHit = 0;

  constructor(heroes: Combatant[], enemies: Combatant[], random: Random, tactic?: TacticData) {
    this.heroes = heroes;
    this.enemies = enemies;
    this.random = random;
    this.tactic = tactic;
    for (const hero of heroes) {
      this.damageByHero[hero.id] = 0;
      this.healingByHero[hero.id] = 0;
    }
  }

  // Alle lebenden Helden bzw. Gegner.
  livingHeroes(): Combatant[] {
    return this.heroes.filter((hero) => hero.isAlive());
  }
  livingEnemies(): Combatant[] {
    return this.enemies.filter((enemy) => enemy.isAlive());
  }

  // Ist der Kampf entschieden (eine Seite komplett tot)?
  isDecided(): boolean {
    return this.livingHeroes().length === 0 || this.livingEnemies().length === 0;
  }

  // Würfelt einen kritischen Treffer aus: liefert den Faktor (1 oder critMultiplier).
  rollCrit(attacker: Combatant): number {
    if (attacker.critChance > 0 && this.random.chance(attacker.critChance)) {
      return COMBAT_RULES.critMultiplier;
    }
    return 1;
  }

  // Fügt einem Ziel Schaden zu. Rüstung, Schild und Panzer werden hier abgezogen,
  // außer ignoreArmor ist gesetzt (Fluch). Die Boss-Taktik ändert den Schaden beider Seiten.
  // Liefert den tatsächlich verursachten Schaden.
  dealDamage(attacker: Combatant, target: Combatant, rawAmount: number, ignoreArmor = false): number {
    if (!target.isAlive()) {
      return 0;
    }
    let amount = rawAmount;
    if (this.tactic !== undefined) {
      if (attacker.isHero) amount *= this.tactic.damageDealtFactor;
      if (target.isHero) amount *= this.tactic.damageTakenFactor;
    }
    if (!ignoreArmor) {
      amount *= 1 - target.armor / (target.armor + COMBAT_RULES.armorConstant);
      if (target.shield) amount *= 1 - target.shield.value;
      if (target.armorBuff) amount *= 1 - target.armorBuff.value;
    }
    amount = Math.min(amount, target.health);
    target.health -= amount;
    this.log({ type: 'damage', actorId: attacker.id, targetId: target.id, amount });
    if (attacker.isHero) {
      this.damageByHero[attacker.id] = (this.damageByHero[attacker.id] ?? 0) + amount;
    }
    if (!target.isAlive()) {
      this.log({ type: 'death', actorId: attacker.id, targetId: target.id });
      this.triggerBond(target);
    }
    return amount;
  }

  // Wie stark eine Mechanik bzw. ein Bund wirkt: 1, außer die Boss-Taktik schwächt genau diese.
  softenFactor(mechanicId: string): number {
    const softens = this.tactic?.softens;
    return softens !== undefined && softens.mechanicId === mechanicId ? softens.factor : 1;
  }

  // Ein Gegner mit Bund ist gefallen: Alle überlebenden Gegner mit demselben Bund werden stärker.
  private triggerBond(fallen: Combatant): void {
    const bond = fallen.bond;
    if (bond === undefined) {
      return;
    }
    for (const enemy of this.livingEnemies()) {
      if (enemy.bond?.id === bond.id) {
        enemy.damageFactor *= 1 + bond.powerBonus * this.softenFactor(bond.id);
        this.log({ type: 'bond', actorId: enemy.id, targetId: fallen.id, abilityId: bond.id });
      }
    }
  }

  // Heilt ein Ziel, höchstens bis zum vollen Leben. Tote werden nicht geheilt.
  heal(healer: Combatant, target: Combatant, rawAmount: number): void {
    if (!target.isAlive()) {
      return;
    }
    const amount = Math.min(rawAmount, target.maxHealth - target.health);
    target.health += amount;
    this.log({ type: 'heal', actorId: healer.id, targetId: target.id, amount });
    this.healingByHero[healer.id] = (this.healingByHero[healer.id] ?? 0) + amount;
  }

  // Zählt eine verhinderte bzw. wirksame Mechanik mit.
  recordCountered(hero: Combatant, enemy: Combatant, counter: CounterId): void {
    this.mechanicsCountered += 1;
    this.log({ type: 'mechanicCountered', actorId: hero.id, targetId: enemy.id, counter });
  }
  recordHit(enemy: Combatant, counter: CounterId): void {
    this.mechanicsHit += 1;
    this.log({ type: 'mechanicHit', actorId: enemy.id, counter });
  }

  // Schreibt ein Ereignis mit der aktuellen Runde ins Protokoll.
  log(event: Omit<BattleEvent, 'round'>): void {
    this.events.push({ round: this.round, ...event });
  }
}

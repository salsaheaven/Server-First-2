// Combatant: ein Kämpfer während eines Kampfes, egal ob Held oder Gegner.
// Hier steht nur der Zustand (Leben, Abklingzeiten, laufende Wirkungen), keine Regeln.

import type { AbilityData, BondData, EnemyData, MechanicData, Role } from '../../core/types';
import { COMBAT_RULES } from '../../data/combatRules';
import type { Hero } from '../Hero';

// Eine Wirkung, die mehrere Runden anhält (Heilung über Zeit oder Fluch).
export interface OverTimeEffect {
  amount: number;       // so viel Leben pro Runde (Heilung bzw. Schaden)
  roundsLeft: number;   // so viele Runden noch
  sourceId: string;     // wer die Wirkung ausgelöst hat
}

// Eine zeitlich begrenzte Verstärkung (Schild, Panzer oder Wutanfall).
export interface TimedBonus {
  value: number;        // Schild/Panzer: Anteil weniger Schaden, Wutanfall: Schaden-Faktor
  roundsLeft: number;
}

export class Combatant {
  readonly id: string;
  readonly isHero: boolean;
  readonly isBoss: boolean;
  readonly isGuest: boolean;                // Gast-Spieler: schwächer und ohne Konter
  readonly role: Role | undefined;          // nur bei Helden
  readonly maxHealth: number;
  readonly power: number;
  readonly armor: number;
  readonly critChance: number;
  readonly abilities: readonly AbilityData[];   // nur bei Helden: Grund-, starke und Konter-Fähigkeit
  readonly mechanics: readonly MechanicData[];  // nur bei Gegnern
  readonly bond: BondData | undefined;          // nur bei Gegnern mit Bund (z.B. Sturmbund)

  health: number;
  readyRound = new Map<string, number>();   // ab welcher Runde eine Fähigkeit wieder bereit ist
  shield: TimedBonus | undefined;           // Held: weniger erlittener Schaden
  armorBuff: TimedBonus | undefined;        // Gegner (Panzer): weniger erlittener Schaden
  rage: TimedBonus | undefined;             // Gegner (Wutanfall): mehr Schaden
  healOverTime: OverTimeEffect[] = [];
  curses: OverTimeEffect[] = [];
  casting: MechanicData | undefined;        // Gegner: angekündigte Mechanik, die nächste Runde wirkt
  damageFactor = 1;                         // Gegner: wächst, wenn ein Bund greift

  private constructor(values: {
    id: string; isHero: boolean; isBoss: boolean; isGuest: boolean; role: Role | undefined;
    maxHealth: number; power: number; armor: number; critChance: number;
    abilities: readonly AbilityData[]; mechanics: readonly MechanicData[]; bond: BondData | undefined;
  }) {
    this.id = values.id;
    this.isHero = values.isHero;
    this.isBoss = values.isBoss;
    this.isGuest = values.isGuest;
    this.role = values.role;
    this.maxHealth = values.maxHealth;
    this.power = values.power;
    this.armor = values.armor;
    this.critChance = values.critChance;
    this.abilities = values.abilities;
    this.mechanics = values.mechanics;
    this.bond = values.bond;
    this.health = values.maxHealth;
  }

  // Baut einen Kämpfer aus einem Helden (mit seinen fertigen Kampfwerten).
  // Ein Gast-Spieler hat nur COMBAT_RULES.guestStrength seiner Werte und kontert nie.
  static fromHero(hero: Hero, isGuest = false): Combatant {
    const stats = hero.getStats();
    const heroClass = hero.getClass();
    const strength = isGuest ? COMBAT_RULES.guestStrength : 1;
    return new Combatant({
      id: hero.id, isHero: true, isBoss: false, isGuest, role: heroClass.role,
      maxHealth: Math.round(stats.maxHealth * strength), power: stats.power * strength, armor: stats.armor * strength,
      critChance: stats.critChance, abilities: heroClass.abilities, mechanics: [], bond: undefined,
    });
  }

  // Baut einen Kämpfer aus Gegner-Daten. Die Position macht die id eindeutig (z.B. "pilzling-1").
  static fromEnemy(enemy: EnemyData, position: number): Combatant {
    return new Combatant({
      id: `${enemy.id}-${position}`, isHero: false, isBoss: enemy.isBoss, isGuest: false, role: undefined,
      maxHealth: enemy.maxHealth, power: enemy.power, armor: enemy.armor, critChance: 0,
      abilities: [], mechanics: enemy.mechanics, bond: enemy.bond,
    });
  }

  // Lebt der Kämpfer noch?
  isAlive(): boolean {
    return this.health > 0;
  }

  // Kraft eines Gegners samt Bund-Verstärkung (bei Helden einfach die Kraft).
  effectivePower(): number {
    return this.power * this.damageFactor;
  }

  // Anteil des Lebens (0 bis 1).
  healthFraction(): number {
    return this.health / this.maxHealth;
  }

  // Ist die Fähigkeit in dieser Runde bereit?
  isReady(ability: AbilityData, round: number): boolean {
    return (this.readyRound.get(ability.id) ?? 0) <= round;
  }

  // Merkt sich, dass die Fähigkeit benutzt wurde, und startet ihre Abklingzeit.
  startCooldown(ability: AbilityData, round: number): void {
    this.readyRound.set(ability.id, round + ability.cooldown);
  }
}

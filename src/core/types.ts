// Gemeinsame Typen des Spiels. Sie beschreiben, wie die Daten aussehen,
// und werden von Logik, Daten und Oberfläche gemeinsam benutzt.

// Die 6 Seltenheiten, von gewöhnlich bis legendär.
export type RarityId = 'grey' | 'white' | 'green' | 'blue' | 'purple' | 'orange';

// Die 3 Ausrüstungsplätze eines Helden.
export type Slot = 'weapon' | 'armor' | 'trinket';

// Zusatzwerte, die ein Item je nach Seltenheit haben kann.
export type ExtraStat = 'crit' | 'haste' | 'health';

// Eine Seltenheit mit ihren Zahlen (die Werte stehen in src/data/rarities.ts).
export interface RarityData {
  id: RarityId;
  name: string;            // Anzeigename, z.B. "Lila"
  cssVar: string;          // CSS-Variable für die Farbe, z.B. "--rarity-purple"
  itemLevelBonus: number;  // so viel Item-Level kommt durch die Seltenheit dazu
  extraStatCount: number;  // so viele Zusatzwerte hat ein Item dieser Seltenheit
}

// Ein Zusatzwert mit Anzeigenamen.
export interface ExtraStatData {
  id: ExtraStat;
  name: string;            // Anzeigename, z.B. "Krit"
}

// Ein Ausrüstungsgegenstand.
export interface Item {
  id: string;
  slot: Slot;
  rarity: RarityId;
  itemLevel: number;       // der Hauptwert, die große Zahl
  extraStats: ExtraStat[]; // 0 bis 2 verschiedene Zusatzwerte
}

// ---------------------------------------------------------------------------
// Klassen, Fähigkeiten und Kampfwerte
// ---------------------------------------------------------------------------

// Die 8 Klassen (Anzeigenamen stehen in src/data/classes.ts).
export type ClassId =
  | 'guardian' | 'bearwarden' | 'priestess' | 'shaman'
  | 'rogue' | 'berserker' | 'mage' | 'huntress';

// Die Rolle in der Gruppe: 1 Tank, 1 Heiler, 3 Schaden.
export type Role = 'tank' | 'healer' | 'damage';

// Nahkampf oder Fernkampf (wichtig für die Szene und für manche Boss-Mechaniken).
export type Range = 'melee' | 'ranged';

// Die 4 Konter: Unterbrechen, Fluch lösen, Panzer brechen, Wutanfall dämpfen.
export type CounterId = 'interrupt' | 'cleanse' | 'breakArmor' | 'calm';

// Jede Klasse hat genau 3 Fähigkeiten: Grundfähigkeit, starke Fähigkeit, Konter.
export type AbilityKind = 'basic' | 'strong' | 'counter';

// Was eine Fähigkeit bewirkt.
// damage = Schaden, heal = Heilung, shield = weniger erlittener Schaden für einige Runden.
export type AbilityEffect = 'damage' | 'heal' | 'shield';

// Wen eine Fähigkeit trifft.
export type AbilityTarget = 'enemy' | 'allEnemies' | 'ally' | 'allAllies' | 'self';

// Eine Fähigkeit mit ihren Kampfwerten.
export interface AbilityData {
  id: string;
  name: string;
  kind: AbilityKind;
  effect: AbilityEffect;
  target: AbilityTarget;
  // damage/heal: Vielfaches der Kraft (1.0 = einmal die Kraft).
  // shield: Anteil weniger Schaden (0.4 = 40 % weniger).
  power: number;
  cooldown: number;      // Abklingzeit in Runden (0 = jede Runde nutzbar)
  duration?: number;     // shield: so viele Runden; heal mit duration: Heilung über Zeit pro Runde
  counter?: CounterId;   // nur bei der Konter-Fähigkeit
}

// Die drei Grundwerte eines Kämpfers.
export interface BaseStats {
  health: number;  // Leben
  power: number;   // Kraft: Schaden bzw. Heilung
  armor: number;   // Rüstung: verringert erlittenen Schaden
}

// Eine Klasse mit Rolle, Konter, Werten und Fähigkeiten.
export interface ClassData {
  id: ClassId;
  name: string;
  role: Role;
  range: Range;
  counter: CounterId;
  baseStats: BaseStats;       // Werte auf Level 1
  growthPerLevel: BaseStats;  // so viel kommt pro Level dazu
  abilities: readonly [AbilityData, AbilityData, AbilityData]; // basic, strong, counter
}

// Ein Konter mit Anzeigenamen.
export interface CounterData {
  id: CounterId;
  name: string;
}

// Seltenheit eines Helden (nicht Grau oder Weiß: Helden sind mindestens Grün).
export type HeroRarityId = 'green' | 'blue' | 'purple' | 'orange';

// Seltenheit eines Helden mit ihrer Wirkung auf die Grundwerte.
export interface HeroRarityData {
  id: HeroRarityId;
  statMultiplier: number;  // 1.1 = alle Grundwerte +10 %
}

// Die fertigen Kampfwerte eines Helden (Klasse + Level + Seltenheit + Ausrüstung).
export interface CombatStats {
  maxHealth: number;
  power: number;
  armor: number;
  critChance: number;  // 0 bis 1
}

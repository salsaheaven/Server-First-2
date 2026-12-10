// Gemeinsame Typen des Spiels. Sie beschreiben, wie die Daten aussehen,
// und werden von Logik, Daten und Oberfläche gemeinsam benutzt.

// Die 6 Seltenheiten, von gewöhnlich bis legendär.
export type RarityId = 'grey' | 'white' | 'green' | 'blue' | 'purple' | 'orange';

// Die 3 Ausrüstungsplätze eines Helden.
export type Slot = 'weapon' | 'armor' | 'trinket';

// Die 7 Wochentage. Tag 1 einer Saison ist ein Montag.
export type Weekday = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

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

// ---------------------------------------------------------------------------
// Gegner und Kampf
// ---------------------------------------------------------------------------

// Eine Boss-Mechanik. Sie wird eine Runde vorher angekündigt und kann mit dem passenden Konter verhindert werden.
// Wirkung ohne Konter (je nach Konter-Art):
// interrupt  = großer Zauber: Schaden an allen Helden (power × Kraft des Gegners)
// cleanse    = Fluch: ein zufälliger Held nimmt duration Runden lang Schaden (power × Kraft, ohne Rüstung)
// breakArmor = Panzer: der Gegner nimmt duration Runden lang power-Anteil weniger Schaden (0.8 = 80 % weniger)
// calm       = Wutanfall: der Gegner macht duration Runden lang (1 + power)-fachen Schaden
export interface MechanicData {
  id: string;
  name: string;
  counter: CounterId;
  everyRounds: number;   // wird in jeder Runde angekündigt, die durch diese Zahl teilbar ist
  power: number;
  duration?: number;     // nur cleanse, breakArmor, calm
}

// Ein Bund zwischen Gegnern (z.B. Sturmbund der Sturmzwillinge): Stirbt einer, macht jeder überlebende Gegner
// mit demselben Bund (1 + powerBonus)-fachen Schaden. Kein Konter möglich, nur eine Boss-Taktik schwächt ihn.
export interface BondData {
  id: string;
  name: string;
  powerBonus: number;
}

// Ein Gegner (Trash oder Boss). Die Werte sind fest, ohne Level.
export interface EnemyData {
  id: string;
  name: string;
  isBoss: boolean;
  maxHealth: number;
  power: number;
  armor: number;
  mechanics: readonly MechanicData[];
  bond?: BondData;
}

// Eine Boss-Taktik (KONZEPT.md, Abschnitt 7.1): ändert den Schaden beider Seiten und kann eine Mechanik oder einen Bund schwächen.
export interface TacticData {
  id: string;
  name: string;
  damageDealtFactor: number;   // Schaden der Helden × diese Zahl
  damageTakenFactor: number;   // Schaden an Helden × diese Zahl
  softens?: { mechanicId: string; factor: number };  // diese Mechanik bzw. dieser Bund wirkt nur factor-fach
}

// Zusätzliche Angaben für einen Kampf (alles freiwillig).
export interface BattleOptions {
  guestIds?: readonly string[];  // diese Helden sind Gast-Spieler: schwächer und ohne Konter
  tactic?: TacticData;
}

// Ein Ereignis im Kampf. Aus der Liste aller Ereignisse entstehen später Szene und Kampfbericht.
export type BattleEventType =
  | 'ability'            // ein Kämpfer nutzt eine Fähigkeit (abilityId)
  | 'damage'             // Schaden (amount) an targetId
  | 'heal'               // Heilung (amount) an targetId
  | 'mechanicStart'      // ein Gegner kündigt eine Mechanik an (abilityId = Mechanik-id, counter)
  | 'mechanicCountered'  // ein Held verhindert die Mechanik (actorId = Held, targetId = Gegner, counter)
  | 'mechanicHit'        // die Mechanik wirkt, weil sie nicht verhindert wurde (actorId = Gegner, counter)
  | 'bond'              // ein Bund greift: actorId wird stärker, weil targetId gefallen ist (abilityId = Bund-id)
  | 'death';             // targetId ist gefallen

export interface BattleEvent {
  round: number;
  type: BattleEventType;
  actorId: string;
  targetId?: string;
  abilityId?: string;
  amount?: number;
  counter?: CounterId;
}

// Das Ergebnis eines Kampfes.
export interface BattleResult {
  won: boolean;
  rounds: number;                          // so viele Runden hat der Kampf gedauert
  bossHealthPercent: number;               // übriges Leben des Bosses in Prozent (0–100, abgerundet); ohne Boss: aller Gegner zusammen
  survivorIds: string[];                   // ids der Helden, die am Ende noch leben
  damageByHero: Record<string, number>;    // verursachter Schaden je Held-id (gerundet)
  healingByHero: Record<string, number>;   // geleistete Heilung je Held-id (gerundet, nur tatsächlich geheiltes Leben)
  mechanicsCountered: number;
  mechanicsHit: number;
  events: BattleEvent[];
  fighters: BattleFighter[];               // alle Kämpfer zu Kampfbeginn: erst die Helden, dann die Gegner
}

// ---------------------------------------------------------------------------
// Dungeons
// ---------------------------------------------------------------------------

// Ein Dungeon: Begegnungen der Reihe nach, die letzte ist der Boss (KONZEPT.md, Abschnitt 6).
export interface DungeonData {
  id: string;
  name: string;
  minLevel: number;                              // empfohlener Level-Bereich (nur Anzeige)
  maxLevel: number;
  encounters: readonly (readonly EnemyData[])[]; // jede Begegnung ist ein Kampf gegen diese Gegner; die letzte ist der Boss
  chestItemLevel: number;                        // Grund-Item-Level der Kiste nach einem Lauf
  xpPerEncounter: number;                        // EP für jeden Helden der Gruppe je gewonnener Begegnung
  xpBossBonus: number;                           // zusätzliche EP, wenn der Boss fällt
}

// Das Ergebnis eines Dungeon-Laufs.
export interface DungeonRunResult {
  dungeonId: string;
  battles: BattleResult[];      // alle gekämpften Begegnungen in Reihenfolge; endet mit dem ersten verlorenen Kampf
  encountersWon: number;
  bossDefeated: boolean;
  bossHealthPercent: number;    // 0 bei Boss-Kill; Boss-Kampf verloren: dessen Wert; Boss nicht erreicht: 100
  xpPerHero: number;            // encountersWon × xpPerEncounter, bei Boss-Kill + xpBossBonus
}

// Die Kämpfer eines Kampfes stehen in battleTypes.ts.
import type { BattleFighter } from './battleTypes';
export type { BattleFighter } from './battleTypes';

// Die Typen für den Tag-Ablauf stehen in dayTypes.ts (eigene Datei, damit diese hier kurz bleibt).
export type { ChestResult, DayReport, DayTask, GroupAssignment, GroupProblem, HeroDayResult } from './dayTypes';
export type {
  DayChoices, PendingRaidLoot, RaidAttempt, RaidBossData, RaidData, RaidDayResult, RaidGuestView, RaidMechanicView, RaidStatus,
} from './raidTypes';

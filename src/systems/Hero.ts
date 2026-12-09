// Hero: ein Held mit Klasse, Seltenheit, Level, EP und 3 Ausrüstungsplätzen.
// Er berechnet aus diesen Angaben seine fertigen Kampfwerte (KONZEPT.md, Abschnitt 3).
// Alle Zahlen kommen aus src/data/, hier stehen nur die Rechenwege.

import type {
  ClassData,
  ClassId,
  CombatStats,
  HeroRarityData,
  HeroRarityId,
  Item,
  Slot,
} from '../core/types';
import { CLASSES } from '../data/classes';
import {
  BASE_CRIT_CHANCE,
  EXTRA_STAT_EFFECTS,
  HERO_RARITIES,
  ITEM_STATS_PER_LEVEL,
  XP_RULES,
} from '../data/heroes';

// Die 3 Ausrüstungsplätze in fester Reihenfolge.
const SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// So wird ein Held gespeichert und wieder geladen.
export interface HeroSaveData {
  id: string;
  name: string;
  classId: ClassId;
  rarity: HeroRarityId;
  level: number;
  xp: number;
  equipment: Partial<Record<Slot, Item>>;
}

// Sucht die Klassendaten zur angegebenen id.
// Ist die id unbekannt, ist das ein Programmierfehler und wir werfen einen Fehler.
function getClassData(id: ClassId): ClassData {
  const classData = CLASSES.find((entry) => entry.id === id);
  if (classData === undefined) {
    throw new Error(`Hero: Unbekannte Klasse "${id}".`);
  }
  return classData;
}

// Sucht die Seltenheitsdaten zur angegebenen id.
// Ist die id unbekannt, ist das ein Programmierfehler und wir werfen einen Fehler.
function getRarityData(id: HeroRarityId): HeroRarityData {
  const rarity = HERO_RARITIES.find((entry) => entry.id === id);
  if (rarity === undefined) {
    throw new Error(`Hero: Unbekannte Helden-Seltenheit "${id}".`);
  }
  return rarity;
}

// Ein Held. Er startet auf Level 1 ohne EP und ohne Ausrüstung.
export class Hero {
  // Diese Angaben ändern sich nie und sind deshalb nur lesbar.
  public readonly id: string;
  public readonly name: string;
  public readonly classId: ClassId;
  public readonly rarity: HeroRarityId;

  // Diese Angaben ändern sich im Spiel und sind deshalb privat.
  private level: number;
  private xp: number;
  private equipment: Partial<Record<Slot, Item>>;

  // Legt einen neuen Helden auf Level 1 an.
  constructor(options: { id: string; name: string; classId: ClassId; rarity: HeroRarityId }) {
    this.id = options.id;
    this.name = options.name;
    this.classId = options.classId;
    this.rarity = options.rarity;
    this.level = 1;
    this.xp = 0;
    this.equipment = {};
  }

  // Gibt das aktuelle Level zurück.
  public getLevel(): number {
    return this.level;
  }

  // Gibt die aktuellen Erfahrungspunkte zurück.
  public getXp(): number {
    return this.xp;
  }

  // Gibt die Daten der Klasse dieses Helden zurück.
  public getClass(): ClassData {
    return getClassData(this.classId);
  }

  // Gibt an, wie viele EP bis zum nächsten Level fehlen.
  // Auf dem Max-Level gibt es kein nächstes Level, deshalb 0.
  public getXpToNextLevel(): number {
    if (this.level >= XP_RULES.maxLevel) {
      return 0;
    }
    return XP_RULES.base + XP_RULES.perLevel * (this.level - 1);
  }

  // Fügt EP hinzu und steigt so oft wie möglich auf.
  // Gibt zurück, wie viele Level gewonnen wurden. Auf dem Max-Level werden EP verworfen.
  public addXp(amount: number): number {
    if (this.level >= XP_RULES.maxLevel) {
      this.xp = 0;
      return 0;
    }

    this.xp += amount;
    let gainedLevels = 0;

    // Solange genug EP für das nächste Level da sind, steigen wir auf.
    while (this.level < XP_RULES.maxLevel) {
      const needed = this.getXpToNextLevel();
      if (this.xp < needed) {
        break;
      }
      this.xp -= needed;
      this.level += 1;
      gainedLevels += 1;
    }

    // Auf dem Max-Level bleiben keine EP übrig.
    if (this.level >= XP_RULES.maxLevel) {
      this.xp = 0;
    }

    return gainedLevels;
  }

  // Gibt das Item auf dem angegebenen Platz zurück (oder undefined, wenn der Platz leer ist).
  public getEquipped(slot: Slot): Item | undefined {
    return this.equipment[slot];
  }

  // Legt ein Item in seinen Platz und gibt das vorherige Item zurück.
  public equip(item: Item): Item | undefined {
    const previous = this.equipment[item.slot];
    this.equipment[item.slot] = item;
    return previous;
  }

  // Gibt das Item-Level als abgerundeten Durchschnitt aller 3 Plätze zurück.
  // Ein leerer Platz zählt als 0.
  public getItemLevel(): number {
    let total = 0;
    for (const slot of SLOTS) {
      const item = this.equipment[slot];
      if (item !== undefined) {
        total += item.itemLevel;
      }
    }
    return Math.floor(total / SLOTS.length);
  }

  // Berechnet die fertigen Kampfwerte aus Klasse, Level, Seltenheit und Ausrüstung.
  public getStats(): CombatStats {
    const classData = this.getClass();
    const rarity = getRarityData(this.rarity);

    // 1. Grundwert = Startwert + Wachstum pro Level.
    const levelsGained = this.level - 1;
    let health = classData.baseStats.health + classData.growthPerLevel.health * levelsGained;
    let power = classData.baseStats.power + classData.growthPerLevel.power * levelsGained;
    let armor = classData.baseStats.armor + classData.growthPerLevel.armor * levelsGained;

    // 2. Seltenheit verstärkt die Grundwerte.
    health *= rarity.statMultiplier;
    power *= rarity.statMultiplier;
    armor *= rarity.statMultiplier;

    // 3. Ausrüstung addiert Werte und Zusatzwerte zählen wir mit.
    let hasteCount = 0;
    let healthCount = 0;
    let critCount = 0;

    for (const slot of SLOTS) {
      const item = this.equipment[slot];
      if (item === undefined) {
        continue;
      }

      const perLevel = ITEM_STATS_PER_LEVEL[slot];
      health += perLevel.health * item.itemLevel;
      power += perLevel.power * item.itemLevel;
      armor += perLevel.armor * item.itemLevel;

      for (const extra of item.extraStats) {
        if (extra === 'haste') {
          hasteCount += 1;
        } else if (extra === 'health') {
          healthCount += 1;
        } else if (extra === 'crit') {
          critCount += 1;
        }
      }
    }

    // 4. Tempo erhöht die Kraft, Leben erhöht das Leben.
    power *= 1 + EXTRA_STAT_EFFECTS.powerBonusPerHaste * hasteCount;
    health *= 1 + EXTRA_STAT_EFFECTS.healthBonusPerHealth * healthCount;

    // 5. Krit-Chance = Grundchance plus Zusatzwerte.
    const critChance = BASE_CRIT_CHANCE + EXTRA_STAT_EFFECTS.critChancePerCrit * critCount;

    // 6. Runden: Leben und Rüstung ganzzahlig, Kraft auf eine Nachkommastelle.
    return {
      maxHealth: Math.round(health),
      power: Math.round(power * 10) / 10,
      armor: Math.round(armor),
      critChance,
    };
  }

  // Wandelt den Helden in speicherbare Daten um.
  public toSaveData(): HeroSaveData {
    return {
      id: this.id,
      name: this.name,
      classId: this.classId,
      rarity: this.rarity,
      level: this.level,
      xp: this.xp,
      equipment: { ...this.equipment },
    };
  }

  // Baut einen Helden aus gespeicherten Daten wieder auf.
  public static fromSaveData(data: HeroSaveData): Hero {
    const hero = new Hero({
      id: data.id,
      name: data.name,
      classId: data.classId,
      rarity: data.rarity,
    });
    hero.level = data.level;
    hero.xp = data.xp;
    hero.equipment = { ...data.equipment };
    return hero;
  }
}

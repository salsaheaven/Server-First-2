// Ansicht für den Helden-Steckbrief (KONZEPT.md, Abschnitt 3.7).
// Macht aus einem Helden fertige Anzeige-Daten: Werte, Ausrüstung, Fähigkeiten mit Erklärung,
// Level-Up-Stufen und den Lore-Text. Der Steckbrief (HeroSheet.svelte) zeigt sie nur noch an.

import type { AbilityKind, HeroRarityId, RarityId, Slot } from '../core/types';
import { COUNTERS } from '../data/counters';
import { ABILITY_DESCRIPTIONS, DEFAULT_HERO_LORE, HERO_LORE } from '../data/heroTexts';
import { LEVEL_UP_CHOICE_LEVELS } from '../data/heroes';
import { EXTRA_STATS, RARITIES } from '../data/rarities';
import { TEXTS } from '../data/texts';
import type { Hero } from '../systems/Hero';
import { fillText } from './views';

// Die 3 Ausrüstungsplätze in der Reihenfolge, in der sie im Steckbrief stehen.
const SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// Ein Ausrüstungsplatz im Steckbrief. Ist der Platz leer, fehlen rarity und itemLevel.
export interface SheetSlotView {
  slotName: string;           // z.B. „Waffe“
  rarity?: RarityId;
  rarityName?: string;        // z.B. „Blau“
  itemLevel?: number;
  extras: string;             // Zusatzwerte, z.B. „Krit, Tempo“ (leer: keine)
}

// Eine Fähigkeit im Steckbrief.
export interface SheetAbilityView {
  name: string;
  kind: AbilityKind;
  kindName: string;           // z.B. „Starke Fähigkeit“
  description: string;        // ein Satz Erklärung
  counterName?: string;       // nur beim Konter, z.B. „Unterbrechen“
  cooldownText: string;       // z.B. „alle 3 Runden“ oder „jede Runde“
}

// Eine Stufe der Level-Up-Wahl (Level 5, 10, 15, 20).
export interface SheetLevelUpView {
  level: number;
  reached: boolean;           // hat der Held dieses Level schon erreicht?
}

// Alles, was der Steckbrief über einen Helden zeigt.
export interface HeroSheetView {
  id: string;
  name: string;
  classIcon: string;
  className: string;
  roleName: string;
  rarity: HeroRarityId;
  level: number;
  xp: number;
  xpToNextLevel: number;      // 0 auf dem Max-Level
  itemLevel: number;
  health: number;
  power: number;
  armor: number;
  critPercent: number;        // Krit-Chance in Prozent, z.B. 10
  equipment: SheetSlotView[];
  abilities: SheetAbilityView[];
  levelUps: SheetLevelUpView[];
  lore: string;
}

// Sucht den Anzeigenamen einer Item-Seltenheit.
function getRarityName(rarity: RarityId): string {
  return RARITIES.find((entry) => entry.id === rarity)?.name ?? rarity;
}

// Baut die Ansicht eines Ausrüstungsplatzes.
function toSlotView(hero: Hero, slot: Slot): SheetSlotView {
  const item = hero.getEquipped(slot);
  const slotName = TEXTS.slots[slot];
  if (item === undefined) {
    return { slotName, extras: '' };
  }
  const extras = item.extraStats.map((extra) => EXTRA_STATS.find((entry) => entry.id === extra)?.name ?? extra);
  return {
    slotName,
    rarity: item.rarity,
    rarityName: getRarityName(item.rarity),
    itemLevel: item.itemLevel,
    extras: extras.join(', '),
  };
}

// Gibt den Lore-Text zu einem Spielernamen zurück (oder den Ersatztext).
export function getHeroLore(name: string): string {
  return HERO_LORE[name] ?? fillText(DEFAULT_HERO_LORE, { name });
}

// Baut den Steckbrief eines Helden (auch für Bewerber, siehe createHeroFromApplicant).
export function toHeroSheetView(hero: Hero): HeroSheetView {
  const heroClass = hero.getClass();
  const stats = hero.getStats();
  const level = hero.getLevel();

  const abilities = heroClass.abilities.map((ability): SheetAbilityView => {
    const counter = COUNTERS.find((entry) => entry.id === ability.counter);
    return {
      name: ability.name,
      kind: ability.kind,
      kindName: TEXTS.heroSheet.abilityKinds[ability.kind],
      description: ABILITY_DESCRIPTIONS[ability.id] ?? '',
      counterName: counter?.name,
      cooldownText: ability.cooldown === 0
        ? TEXTS.heroSheet.everyRound
        : fillText(TEXTS.heroSheet.cooldown, { rounds: ability.cooldown }),
    };
  });

  return {
    id: hero.id,
    name: hero.name,
    classIcon: TEXTS.classIcons[hero.classId],
    className: heroClass.name,
    roleName: TEXTS.roles[heroClass.role],
    rarity: hero.rarity,
    level,
    xp: hero.getXp(),
    xpToNextLevel: hero.getXpToNextLevel(),
    itemLevel: hero.getItemLevel(),
    health: stats.maxHealth,
    power: stats.power,
    armor: stats.armor,
    critPercent: Math.round(stats.critChance * 100),
    equipment: SLOTS.map((slot) => toSlotView(hero, slot)),
    abilities,
    levelUps: LEVEL_UP_CHOICE_LEVELS.map((stepLevel) => ({ level: stepLevel, reached: level >= stepLevel })),
    lore: getHeroLore(hero.name),
  };
}

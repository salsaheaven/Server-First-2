// Ansichten für die Oberfläche: macht aus Spiel-Objekten einfache Daten zum Anzeigen.
// Die Bildschirme bekommen nur diese Daten und können den Spielzustand so nie aus Versehen verändern.

import type { Applicant } from '../core/applicantTypes';
import type { ClassId, HeroRarityId, Role } from '../core/types';
import { DUNGEONS } from '../data/dungeons';
import { WOLKENZITADELLE } from '../data/raids';
import { TEXTS } from '../data/texts';
import { createHeroFromApplicant } from '../systems/Applicants';
import type { Hero } from '../systems/Hero';

// Was ein Bildschirm über einen Helden wissen muss.
export interface HeroView {
  id: string;
  name: string;
  classId: ClassId;
  className: string;
  classIcon: string;
  role: Role;
  roleName: string;
  rarity: HeroRarityId;
  level: number;
  xp: number;
  xpToNextLevel: number;  // 0 auf dem Max-Level
  isMaxLevel: boolean;
  itemLevel: number;
}

// Baut die Ansicht eines Helden.
export function toHeroView(hero: Hero): HeroView {
  const heroClass = hero.getClass();
  const xpToNextLevel = hero.getXpToNextLevel();
  return {
    id: hero.id,
    name: hero.name,
    classId: hero.classId,
    className: heroClass.name,
    classIcon: TEXTS.classIcons[hero.classId],
    role: heroClass.role,
    roleName: TEXTS.roles[heroClass.role],
    rarity: hero.rarity,
    level: hero.getLevel(),
    xp: hero.getXp(),
    xpToNextLevel,
    isMaxLevel: xpToNextLevel === 0,
    itemLevel: hero.getItemLevel(),
  };
}

// Baut die Ansicht eines Bewerbers: so, wie er als Held in den Kader käme (für HeroCard).
export function toApplicantView(applicant: Applicant): HeroView {
  return toHeroView(createHeroFromApplicant(applicant));
}

// Füllt die Platzhalter eines Textes, z.B. fillText('Tag {day}', { day: 3 }) → 'Tag 3'.
// Unbekannte Platzhalter bleiben stehen, damit Fehler auffallen.
export function fillText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

// Der Name eines Raid-Bosses (z.B. „Die Sturmzwillinge“). Unbekannte ids zeigen einfach die id.
export function getRaidBossName(bossId: string): string {
  return WOLKENZITADELLE.bosses.find((boss) => boss.id === bossId)?.name ?? bossId;
}

// Der erklärende Satz zu einer Boss-Taktik (leer, wenn es keinen gibt).
export function getTacticHint(tacticId: string): string {
  const hints: Readonly<Record<string, string>> = TEXTS.raid.tacticHints;
  return hints[tacticId] ?? '';
}

// Was der Gruppen-Bildschirm über einen Dungeon wissen muss.
export interface DungeonView {
  id: string;
  name: string;
  levels: string;                 // z.B. „Level 5–10“
  unlocked: boolean;
  lockedHint: string | undefined; // nur bei gesperrten Dungeons: welcher Boss ihn öffnet
}

// Baut die Ansichten aller Dungeons in ihrer Reihenfolge. unlockedIds: die offenen Dungeons (Game.getUnlockedDungeonIds).
export function toDungeonViews(unlockedIds: readonly string[]): DungeonView[] {
  return DUNGEONS.map((dungeon, index) => {
    const unlocked = unlockedIds.includes(dungeon.id);
    const previous = DUNGEONS[index - 1];
    const bossEncounter = previous?.encounters[previous.encounters.length - 1];
    const bossName = bossEncounter?.find((enemy) => enemy.isBoss)?.name ?? previous?.name ?? '';
    return {
      id: dungeon.id,
      name: dungeon.name,
      levels: fillText(TEXTS.group.dungeonLevels, { min: dungeon.minLevel, max: dungeon.maxLevel }),
      unlocked,
      lockedHint: unlocked ? undefined : fillText(TEXTS.group.dungeonLocked, { boss: bossName }),
    };
  });
}

// Der Name eines Dungeons (unbekannte ids zeigen einfach die id).
export function getDungeonName(dungeonId: string): string {
  return DUNGEONS.find((dungeon) => dungeon.id === dungeonId)?.name ?? dungeonId;
}

// Ansichten für die Oberfläche: macht aus Spiel-Objekten einfache Daten zum Anzeigen.
// Die Bildschirme bekommen nur diese Daten und können den Spielzustand so nie aus Versehen verändern.

import type { ClassId, HeroRarityId, Role } from '../core/types';
import { WOLKENZITADELLE } from '../data/raids';
import { TEXTS } from '../data/texts';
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

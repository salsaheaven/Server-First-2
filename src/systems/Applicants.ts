// Applicants: die Logik rund um Bewerber (KONZEPT.md, Abschnitt 3.3).
// Jeden Montag melden sich neue Spieler. Diese Datei würfelt sie aus und baut aus
// einem Bewerber einen echten Helden. Ins Spiel eingebaut wird das in einem eigenen Ticket.
// Alle Zahlen und Namen kommen aus src/data/applicants.ts, der Zufall nur aus Random.

import type { Applicant } from '../core/applicantTypes';
import type { Random } from '../core/Random';
import type { HeroRarityId, Item, Slot } from '../core/types';
import { APPLICANT_NAMES, APPLICANT_RARITIES, APPLICANT_RULES } from '../data/applicants';
import { CLASSES } from '../data/classes';
import { Hero } from './Hero';

// Die Seltenheiten in der Reihenfolge, in der ihre Gewichte abgezogen werden.
const RARITY_ORDER: readonly HeroRarityId[] = ['green', 'blue', 'purple', 'orange'];

// Die 3 Ausrüstungsplätze, die ein Bewerber mitbringt.
const APPLICANT_SLOTS: readonly Slot[] = ['weapon', 'armor', 'trinket'];

// Die Angaben, die zum Würfeln einer Bewerber-Runde nötig sind.
export interface ApplicantRollInput {
  random: Random;
  week: number;
  roster: readonly Hero[];        // für Start-Level und Start-Item-Level
  takenNames: readonly string[];  // Namen, die schon im Kader sind
  firstNumber: number;            // ids: bewerber-<firstNumber>, bewerber-<firstNumber + 1>, …
}

// Gibt Start-Level und Start-Item-Level neuer Helden zurück.
// Beides liegt APPLICANT_RULES.levelsBelowWeakest bzw. itemLevelsBelowWeakest unter dem
// niedrigsten Wert im Kader, aber nie unter Level 1 bzw. Item-Level 0.
// Ein leerer Kader startet bei Level 1 ohne Ausrüstung.
export function getApplicantStart(roster: readonly Hero[]): { level: number; itemLevel: number } {
  if (roster.length === 0) {
    return { level: 1, itemLevel: 0 };
  }

  // Das niedrigste Level und das niedrigste Item-Level getrennt suchen.
  let lowestLevel = roster[0]?.getLevel() ?? 1;
  let lowestItemLevel = roster[0]?.getItemLevel() ?? 0;
  for (const hero of roster) {
    lowestLevel = Math.min(lowestLevel, hero.getLevel());
    lowestItemLevel = Math.min(lowestItemLevel, hero.getItemLevel());
  }

  return {
    level: Math.max(1, lowestLevel - APPLICANT_RULES.levelsBelowWeakest),
    itemLevel: Math.max(0, lowestItemLevel - APPLICANT_RULES.itemLevelsBelowWeakest),
  };
}

// Würfelt die Seltenheit eines Bewerbers für die angegebene Woche.
// Es gilt der Eintrag aus APPLICANT_RARITIES mit dem größten fromWeek, das noch nicht
// über der Woche liegt. Danach wird ein Wurf auf die Summe der Gewichte gemacht und
// die Gewichte der Reihe nach green, blue, purple, orange abgezogen.
export function pickApplicantRarity(week: number, random: Random): HeroRarityId {
  // Den passenden Eintrag suchen. Die Liste ist nach fromWeek aufsteigend sortiert.
  let step = APPLICANT_RARITIES[0];
  for (const entry of APPLICANT_RARITIES) {
    if (entry.fromWeek <= week) {
      step = entry;
    }
  }
  if (step === undefined) {
    throw new Error('pickApplicantRarity: Keine Seltenheits-Stufe für diese Woche gefunden.');
  }

  // Die Summe aller Gewichte ist die Obergrenze des Wurfs.
  let total = 0;
  for (const rarity of RARITY_ORDER) {
    total += step.weights[rarity];
  }
  if (total <= 0) {
    throw new Error('pickApplicantRarity: Die Summe der Gewichte muss größer als 0 sein.');
  }

  // Gewichte von links nach rechts abziehen: Wo der Wurf zuerst 0 oder kleiner wird, gewinnt.
  let roll = random.int(1, total);
  for (const rarity of RARITY_ORDER) {
    roll -= step.weights[rarity];
    if (roll <= 0) {
      return rarity;
    }
  }

  // Das ist nur bei fehlerhaften Gewichten möglich; dann nehmen wir die letzte Seltenheit.
  return 'orange';
}

// Würfelt eine ganze Runde Bewerber für eine Woche.
// Je Bewerber werden in dieser Reihenfolge Klasse, Seltenheit und Name gewürfelt.
// Namen aus dem Kader und schon gewürfelte Namen werden dabei übersprungen.
export function rollApplicants(input: ApplicantRollInput): Applicant[] {
  const start = getApplicantStart(input.roster);
  const usedNames = new Set<string>(input.takenNames);
  const applicants: Applicant[] = [];

  for (let index = 0; index < APPLICANT_RULES.perWeek; index += 1) {
    // 1. Eine zufällige Klasse aus allen 8 Klassen.
    const classId = input.random.pick(CLASSES).id;

    // 2. Die Seltenheit passend zur Woche.
    const rarity = pickApplicantRarity(input.week, input.random);

    // 3. Einen Namen, der noch nicht im Kader und noch nicht in dieser Runde vergeben ist.
    const availableNames = APPLICANT_NAMES.filter((name) => !usedNames.has(name));
    if (availableNames.length === 0) {
      throw new Error('rollApplicants: Es sind keine freien Bewerber-Namen mehr übrig.');
    }
    const name = input.random.pick(availableNames);
    usedNames.add(name);

    applicants.push({
      id: `bewerber-${input.firstNumber + index}`,
      name,
      classId,
      rarity,
      level: start.level,
      itemLevel: start.itemLevel,
    });
  }

  return applicants;
}

// Baut aus einem Bewerber einen echten Helden für den Kader.
// Das Level wird über EP erreicht (wie bei den Gästen in RaidLineup.ts), damit keine
// Level-Regel doppelt gepflegt werden muss. Ab Item-Level 1 bringt er 3 grüne Items
// ohne Zusatzwerte mit.
export function createHeroFromApplicant(applicant: Applicant): Hero {
  const hero = new Hero({
    id: applicant.id,
    name: applicant.name,
    classId: applicant.classId,
    rarity: applicant.rarity,
  });

  // Level über EP erreichen: Jeder Schritt gibt genau die EP für das nächste Level.
  while (hero.getLevel() < applicant.level) {
    hero.addXp(hero.getXpToNextLevel());
  }

  // Bei Item-Level 0 kommt der Bewerber ohne Ausrüstung.
  if (applicant.itemLevel > 0) {
    for (const slot of APPLICANT_SLOTS) {
      const item: Item = {
        id: `${applicant.id}-${slot}`,
        slot,
        rarity: 'green',
        itemLevel: applicant.itemLevel,
        extraStats: [],
      };
      hero.equip(item);
    }
  }

  return hero;
}

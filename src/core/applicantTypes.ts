// Typen rund um Bewerber (KONZEPT.md, Abschnitt 3.3).
// Jeden Montag melden sich neue Spieler, die man in den Kader aufnehmen kann.

import type { ClassId, HeroRarityId } from './types';

// Ein Bewerber, bevor er aufgenommen wird. Level und Item-Level stehen schon fest,
// damit die Oberfläche sie auf der Karte zeigen kann.
export interface Applicant {
  id: string;          // eindeutig in der Saison, z.B. "bewerber-4"
  name: string;        // Spielername aus APPLICANT_NAMES
  classId: ClassId;
  rarity: HeroRarityId;
  level: number;       // mit diesem Level kommt er in den Kader
  itemLevel: number;   // so hoch ist seine mitgebrachte grüne Ausrüstung (0: keine)
}

// Gewichte für die Seltenheit der Bewerber ab einer bestimmten Woche.
// Beispiel: { green: 70, blue: 30, purple: 0, orange: 0 } heißt 70 % grün, 30 % blau.
export interface ApplicantRarityStep {
  fromWeek: number;
  weights: Record<HeroRarityId, number>;
}

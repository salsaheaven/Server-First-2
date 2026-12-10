// Zahlen und Namen rund um Bewerber (KONZEPT.md, Abschnitt 3.3).
// Alle Zahlen sind Startwerte fürs Balancing.

import type { ApplicantRarityStep } from '../core/applicantTypes';

// Grundregeln: wie viele Bewerber pro Woche, wie groß der Kader werden darf
// und wie weit neue Helden unter dem schwächsten Helden starten.
export const APPLICANT_RULES = {
  perWeek: 3,
  maxRoster: 12,
  levelsBelowWeakest: 2,       // Level = niedrigstes Level im Kader minus 2 (mindestens 1)
  itemLevelsBelowWeakest: 2,   // Item-Level = niedrigstes Item-Level im Kader minus 2 (mindestens 0)
} as const;

// Seltenheit der Bewerber: Später in der Saison kommen bessere Spieler.
// Es gilt der Eintrag mit dem größten fromWeek, das noch nicht über der aktuellen Woche liegt.
export const APPLICANT_RARITIES: readonly ApplicantRarityStep[] = [
  { fromWeek: 1, weights: { green: 70, blue: 30, purple: 0, orange: 0 } },
  { fromWeek: 3, weights: { green: 45, blue: 40, purple: 15, orange: 0 } },
  { fromWeek: 5, weights: { green: 30, blue: 40, purple: 25, orange: 5 } },
];

// Spielernamen für Bewerber (KONZEPT.md, Abschnitt 3.5). Kein Name kommt doppelt im Kader vor.
export const APPLICANT_NAMES: readonly string[] = [
  'Heilomat', 'BrokkLP', 'Pixelpaladin', 'Nachtschicht', 'Lootfee',
  'Tante Trude', 'Bossbub', 'Zauberzwerg', 'Kekskrümel', 'Morgenmuffel',
  'Schildkröte42', 'Pfeilpaul', 'Glitzerglut', 'Rübenritter', 'DerDoktor',
  'Moppelmagier', 'Sturmsocke', 'Ommm', 'Kaktusklaus', 'Lagkönigin',
  'Tankwart', 'Nudelholz', 'Wurstbrot', 'SirAfk', 'Feierabend',
  'Bärchen99', 'Schnarchnase', 'Flinkefinger', 'Kräuterhexe', 'Raidmama',
];

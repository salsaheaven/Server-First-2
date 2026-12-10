// Die Boss-Taktiken (KONZEPT.md, Abschnitt 7.1). Vor jedem Raid-Boss wählt man eine.
// Alle Zahlen sind Startwerte fürs Balancing.

import type { TacticData } from '../core/types';

// Vorsichtig: weniger Schaden nehmen, aber auch weniger austeilen.
export const CAREFUL: TacticData = {
  id: 'careful', name: 'Vorsichtig', damageDealtFactor: 0.85, damageTakenFactor: 0.8,
};

// Alles rein: mehr austeilen, aber auch mehr einstecken.
export const ALL_IN: TacticData = {
  id: 'allIn', name: 'Alles rein', damageDealtFactor: 1.2, damageTakenFactor: 1.2,
};

// Boss-eigene Taktik der Sturmzwillinge (erst nach einem Wipe sichtbar): Schaden auf einen Zwilling bündeln,
// dadurch trifft der Sturmbund nur halb so stark.
export const ONE_BY_ONE: TacticData = {
  id: 'oneByOne', name: 'Einer nach dem anderen', damageDealtFactor: 1, damageTakenFactor: 1,
  softens: { mechanicId: 'sturmbund', factor: 0.5 },
};

// Die allgemeinen Taktiken, die es bei jedem Boss gibt.
export const GENERAL_TACTICS: readonly TacticData[] = [CAREFUL, ALL_IN];

// Boss-eigene Taktik von Mutter Nebelmotte (erst nach einem Wipe sichtbar): Laternen vertreiben den Nebel,
// dadurch wirkt der Nebelschleier nur halb so stark.
export const LANTERNS: TacticData = {
  id: 'lanterns', name: 'Laternen anzünden', damageDealtFactor: 1, damageTakenFactor: 1,
  softens: { mechanicId: 'nebelschleier', factor: 0.5 },
};

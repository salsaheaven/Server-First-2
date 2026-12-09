// Zahlen rund um die Saison: Wochentage, Raid-Tage und Länge (KONZEPT.md, Abschnitt 2).

import type { Weekday } from '../core/types';

// Die Wochentage in ihrer Reihenfolge. Tag 1 einer Saison ist der erste Eintrag.
export const WEEKDAYS: readonly Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// An diesen Tagen ist Raid statt Dungeon.
export const RAID_DAYS: readonly Weekday[] = ['saturday', 'sunday'];

// Eine Saison dauert so viele Wochen.
export const SEASON_RULES = {
  weeks: 6,
} as const;

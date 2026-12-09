// Calendar: rechnet aus der Nummer eines Tages (ab 1) den Wochentag, die Woche
// und ob an diesem Tag Raid ist (KONZEPT.md, Abschnitt 2).
// Die Wochentage und die Länge der Saison kommen aus src/data/season.ts.

import type { Weekday } from '../core/types';
import { RAID_DAYS, SEASON_RULES, WEEKDAYS } from '../data/season';

// Prüft, ob die Tagesnummer gültig ist (ganze Zahl ab 1).
// Ist sie es nicht, ist das ein Programmierfehler und wir werfen einen Fehler.
function checkDay(day: number): void {
  if (!Number.isInteger(day) || day < 1) {
    throw new Error(`Ungültiger Tag: ${day}. Erwartet wird eine ganze Zahl ab 1.`);
  }
}

// Gibt den Wochentag zu einer Tagesnummer zurück.
// Tag 1 ist der erste Eintrag aus WEEKDAYS, danach beginnt es wieder von vorn.
export function getWeekday(day: number): Weekday {
  checkDay(day);
  const weekday = WEEKDAYS[(day - 1) % WEEKDAYS.length];
  if (weekday === undefined) {
    throw new Error(`Kein Wochentag für Tag ${day} gefunden.`);
  }
  return weekday;
}

// Gibt die Woche zu einer Tagesnummer zurück (Tag 1–7 = Woche 1, Tag 8–14 = Woche 2 ...).
export function getWeek(day: number): number {
  checkDay(day);
  return Math.floor((day - 1) / WEEKDAYS.length) + 1;
}

// Sagt, ob an diesem Tag Raid ist (also ob der Wochentag in RAID_DAYS steht).
export function isRaidDay(day: number): boolean {
  checkDay(day);
  return RAID_DAYS.includes(getWeekday(day));
}

// Sagt, ob die Saison an diesem Tag vorbei ist (ab dem Tag nach der letzten Woche).
export function isSeasonOver(day: number): boolean {
  checkDay(day);
  return day > SEASON_RULES.weeks * WEEKDAYS.length;
}

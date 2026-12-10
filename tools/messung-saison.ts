// Mess-Werkzeug: spielt mit der Startgruppe viele Saisons ohne Oberfläche (immer Moosgrotte)
// und zeigt je Dungeon-Tag der ersten Wochen: Boss-Kills, Level und Item-Level im Durchschnitt,
// dazu je Raid-Tag: wie oft die Sturmzwillinge fallen und wie viel Leben ihnen im Schnitt bleibt (ohne Taktik, Beute: erste Karte).
// Aufruf: npm run messung:saison
//
// Damit lässt sich prüfen, ob die Zahlen sichtbar steigen und wann die Moosgrotte zu leicht wird.

import { Game } from '../src/core/Game';
import type { DayReport } from '../src/core/types';

const SEASONS = 200;
const DAYS = 28;  // die ersten 4 Wochen

// Spielt eine Saison bis Tag DAYS und liefert die Tagesberichte.
function playSeason(seed: number): DayReport[] {
  const game = Game.newSeason(seed);
  game.setGroup({ heroIds: game.getHeroes().map((hero) => hero.id), dungeonId: 'moosgrotte' });
  const reports: DayReport[] = [];
  for (let day = 1; day <= DAYS; day++) {
    reports.push(game.endDay());
    if (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
  }
  return reports;
}

// Durchschnitt einer Liste von Zahlen.
function average(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

const seasons = Array.from({ length: SEASONS }, (_, index) => playSeason(index + 1));
const rows = [];
for (let index = 0; index < DAYS; index++) {
  const reports = seasons.map((season) => season[index]).filter((report) => report !== undefined);
  const first = reports[0];
  if (first === undefined || first.dungeonRun === undefined) continue;  // Wochenende überspringen
  const kills = reports.filter((report) => report.dungeonRun?.bossDefeated).length;
  rows.push({
    Tag: first.day,
    Wochentag: first.weekday,
    'Morla-Kill %': Math.round((kills / reports.length) * 100),
    'Level Ø': +average(reports.flatMap((report) => report.heroes.map((hero) => hero.levelAfter))).toFixed(1),
    'Item-Level Ø': +average(reports.flatMap((report) => report.heroes.map((hero) => hero.itemLevelAfter))).toFixed(1),
    'Kiste verschenkt %': Math.round((reports.filter((report) => report.chest?.recipientId === undefined).length / reports.length) * 100),
  });
}
console.table(rows);

// Raid-Tage: Kill-Chance und übriges Boss-Leben (nur Tage, an denen der Raid wirklich gekämpft hat).
const raidRows = [];
for (let index = 0; index < DAYS; index++) {
  const reports = seasons.map((season) => season[index]).filter((report) => report !== undefined);
  const first = reports[0];
  if (first === undefined || first.raid === undefined) continue;
  const attempts = reports.flatMap((report) => report.raid?.attempts.slice(0, 1) ?? []);
  raidRows.push({
    Tag: first.day,
    Wochentag: first.weekday,
    'gekämpft %': Math.round((attempts.length / reports.length) * 100),
    'Zwillinge-Kill %': attempts.length === 0 ? 0 : Math.round((attempts.filter((attempt) => attempt.won).length / attempts.length) * 100),
    'Boss übrig % Ø': attempts.length === 0 ? 0 : Math.round(average(attempts.map((attempt) => attempt.bossHealthPercent))),
    'Item-Level Ø': +average(reports.flatMap((report) => report.heroes.map((hero) => hero.itemLevelAfter))).toFixed(1),
  });
}
console.table(raidRows);

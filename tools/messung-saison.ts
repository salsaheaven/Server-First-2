// Mess-Werkzeug: spielt mit der Startgruppe viele Saisons ohne Oberfläche und zeigt je Dungeon-Tag:
// welcher Dungeon, Boss-Kills, Level und Item-Level im Durchschnitt; dazu je Raid-Tag für jeden Raid-Boss,
// wie oft er fällt und wie viel Leben ihm im Schnitt bleibt (ohne Taktik, Beute: immer die erste Karte);
// am Ende das Rennen gegen die Rivalen (Server First und Platz am Saisonende).
// Aufruf: npm run messung:saison (mit Bewerbern: npm run messung:saison -- --bewerber)
//
// Der Bot geht in die Moosgrotte und wechselt in den Flüsterwald, sobald die Helden im Schnitt
// Level SWITCH_LEVEL haben (wie ein Spieler, der den neuen Dungeon ausprobiert).
// Mit --bewerber nimmt der Bot jeden Montag alle Bewerber auf, bis der Kader voll ist
// (die Dungeon-Gruppe bleibt die Startgruppe; die Neuen helfen im Raid).
// Damit lässt sich prüfen, ob die Zahlen sichtbar steigen und wann ein Dungeon oder Boss zu leicht wird.

import { Game } from '../src/core/Game';
import type { DayReport } from '../src/core/types';
import { WOLKENZITADELLE } from '../src/data/raids';
import { PLAYER_GUILD_ID } from '../src/data/rivals';

const SEASONS = 200;
const DAYS = 42;          // die ganze Saison
const SWITCH_LEVEL = 5;   // ab diesem Level im Schnitt geht der Bot in den Flüsterwald
const HIRE = process.argv.includes('--bewerber');
const finalPlaces: number[] = [];   // Platz der eigenen Gilde am Saisonende (1 = vorn)

// Spielt eine Saison und liefert die Tagesberichte.
function playSeason(seed: number): DayReport[] {
  const game = Game.newSeason(seed);
  const heroIds = game.getHeroes().map((hero) => hero.id);
  game.setGroup({ heroIds, dungeonId: 'moosgrotte' });
  const reports: DayReport[] = [];
  for (let day = 1; day <= DAYS; day++) {
    for (const applicant of HIRE ? [...game.getApplicants()] : []) {
      if (!game.isRosterFull()) game.hireApplicant(applicant.id);
    }
    const level = average(game.getHeroes().filter((hero) => heroIds.includes(hero.id)).map((hero) => hero.getLevel()));
    const forestOpen = game.getUnlockedDungeonIds().includes('fluesterwald');
    if (forestOpen && level >= SWITCH_LEVEL && game.getGroup()?.dungeonId !== 'fluesterwald') {
      game.setGroup({ heroIds, dungeonId: 'fluesterwald' });
    }
    reports.push(game.endDay());
    while (game.getPendingRaidLoot() !== undefined) game.chooseRaidLoot(0);
  }
  finalPlaces.push(game.getRanking('Bot').findIndex((entry) => entry.isPlayer) + 1);
  return reports;
}

// Durchschnitt einer Liste von Zahlen.
function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((total, value) => total + value, 0) / values.length;
}

// Anteil in Prozent, gerundet.
function percent(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

const seasons = Array.from({ length: SEASONS }, (_, index) => playSeason(index + 1));

// Dungeon-Tage.
const rows = [];
for (let index = 0; index < DAYS; index++) {
  const reports = seasons.map((season) => season[index]).filter((report) => report !== undefined);
  const first = reports[0];
  if (first === undefined || first.raid !== undefined) continue;  // Wochenende überspringen
  const runs = reports.flatMap((report) => (report.dungeonRun === undefined ? [] : [report.dungeonRun]));
  const forest = runs.filter((run) => run.dungeonId === 'fluesterwald');
  rows.push({
    Tag: first.day,
    'Flüsterwald %': percent(forest.length, runs.length),
    'Boss-Kill %': percent(runs.filter((run) => run.bossDefeated).length, runs.length),
    'Weidenmann übrig % Ø': forest.length === 0 ? '-' : Math.round(average(forest.map((run) => run.bossHealthPercent))),
    'Level Ø': +average(reports.flatMap((report) => report.heroes.map((hero) => hero.levelAfter))).toFixed(1),
    'Item-Level Ø': +average(reports.flatMap((report) => report.heroes.map((hero) => hero.itemLevelAfter))).toFixed(1),
    'Kiste verschenkt %': percent(reports.filter((report) => report.chest !== undefined && report.chest.recipientId === undefined).length, runs.length),
  });
}
console.table(rows);

// Raid-Tage: je Boss Versuche, Kill-Chance und übriges Leben.
const raidRows = [];
for (let index = 0; index < DAYS; index++) {
  const reports = seasons.map((season) => season[index]).filter((report) => report !== undefined);
  const first = reports[0];
  if (first === undefined || first.raid === undefined) continue;
  const row: Record<string, string | number> = { Tag: first.day, Wochentag: first.weekday };
  for (const boss of WOLKENZITADELLE.bosses) {
    const attempts = reports.flatMap((report) => report.raid?.attempts.filter((attempt) => attempt.bossId === boss.id) ?? []);
    row[`${boss.name}: versucht %`] = percent(attempts.length, reports.length);
    row['Kill %' + ' '.repeat(WOLKENZITADELLE.bosses.indexOf(boss))] = percent(attempts.filter((attempt) => attempt.won).length, attempts.length);
    row['übrig % Ø' + ' '.repeat(WOLKENZITADELLE.bosses.indexOf(boss))] = attempts.length === 0 ? '-' : Math.round(average(attempts.map((attempt) => attempt.bossHealthPercent)));
  }
  row['Item-Level Ø'] = +average(reports.flatMap((report) => report.heroes.map((hero) => hero.itemLevelAfter))).toFixed(1);
  raidRows.push(row);
}
console.table(raidRows);

// Rivalen: Wer legt welchen Boss zuerst (Server First), wann im Schnitt der erste Rivale, Platz am Saisonende.
const kills = seasons.flatMap((season) => season.flatMap((report) => report.guildKills.map((kill) => ({ ...kill, week: report.week }))));
const rivalRows = WOLKENZITADELLE.bosses.map((boss) => {
  const firsts = kills.filter((kill) => kill.bossId === boss.id && kill.serverFirst);
  return {
    Boss: boss.name,
    'Server First eigene Gilde %': percent(firsts.filter((kill) => kill.guildId === PLAYER_GUILD_ID).length, SEASONS),
    'Server First Rivale %': percent(firsts.filter((kill) => kill.guildId !== PLAYER_GUILD_ID).length, SEASONS),
    'Woche erster Kill Ø': +average(firsts.map((kill) => kill.week)).toFixed(1),
  };
});
console.table(rivalRows);
const places = [1, 2, 3, 4, 5].map((place) => ({ Platz: place, '% der Saisons': percent(finalPlaces.filter((entry) => entry === place).length, SEASONS) }));
console.table(places);

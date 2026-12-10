// Mess-Werkzeug: lässt die Startgruppe viele Kämpfe gegen die Moosgrotte bestreiten
// und zeigt Siegchance, Dauer und Konter in einer Tabelle.
// Aufruf: npm run messung:kampf
//
// Damit lässt sich prüfen, ob sich der Kampf richtig anfühlt:
// stärker = öfter gewinnen, Konter = viel leichter, ohne Konter = deutlich schwerer.

import { Random } from '../src/core/Random';
import type { BattleOptions, ClassId, EnemyData, Item } from '../src/core/types';
import { BLITZ, DONNER, DORNENHEXE, NEBELFALTER, NEBELMOTTE, PILZLING, PILZMUTTER_MORLA, SPORENWIRKER, WEIDENMANN, WURZELWICHTEL } from '../src/data/enemies';
import { ALL_IN, CAREFUL, LANTERNS, ONE_BY_ONE } from '../src/data/tactics';
import { Hero } from '../src/systems/Hero';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';

const FIGHTS = 200;
const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];
const WITHOUT_INTERRUPT: ClassId[] = ['bearwarden', 'priestess', 'berserker', 'mage', 'huntress'];
const RAID_GUESTS: ClassId[] = ['guardian', 'priestess', 'rogue', 'mage', 'mage'];

// Baut eine Gruppe auf einem Level, jeder Held mit 3 grünen Items (Item-Level = 2 × Level, wenn nicht angegeben).
function makeGroup(classIds: ClassId[], level: number, itemLevel = level * 2, prefix = 'held'): Hero[] {
  return classIds.map((classId, index) => {
    const hero = new Hero({ id: `${prefix}-${index}`, name: `Held ${index}`, classId, rarity: 'green' });
    while (hero.getLevel() < level) hero.addXp(hero.getXpToNextLevel());
    if (level > 1 && itemLevel > 0) {
      for (const slot of ['weapon', 'armor', 'trinket'] as const) {
        const item: Item = { id: `${slot}-${index}`, slot, rarity: 'green', itemLevel, extraStats: [] };
        hero.equip(item);
      }
    }
    return hero;
  });
}

// Misst eine Begegnung und gibt eine Tabellenzeile zurück.
function measure(
  label: string, makeHeroes: () => Hero[], level: number, enemies: EnemyData[], options: BattleOptions = {},
): Record<string, string | number> {
  let wins = 0, rounds = 0, survivors = 0, countered = 0, hit = 0, bossLeft = 0;
  for (let seed = 1; seed <= FIGHTS; seed++) {
    const result = simulateBattle(makeHeroes(), enemies, new Random(seed), options);
    if (result.won) wins += 1;
    rounds += result.rounds;
    survivors += result.survivorIds.length;
    countered += result.mechanicsCountered;
    hit += result.mechanicsHit;
    bossLeft += result.bossHealthPercent;
  }
  return {
    Begegnung: label,
    Level: level,
    'Sieg %': Math.round((wins / FIGHTS) * 100),
    'Runden Ø': +(rounds / FIGHTS).toFixed(1),
    'Überlebende Ø': +(survivors / FIGHTS).toFixed(1),
    'Gekontert Ø': +(countered / FIGHTS).toFixed(1),
    'Getroffen Ø': +(hit / FIGHTS).toFixed(1),
    'Boss übrig % Ø': Math.round(bossLeft / FIGHTS),
  };
}

const rows = [];
for (const level of [1, 2, 3, 4, 5, 8]) {
  const start = (): Hero[] => makeGroup(START_GROUP, level);
  rows.push(measure('3 Pilzlinge', start, level, [PILZLING, PILZLING, PILZLING]));
  rows.push(measure('2 Sporenwirker', start, level, [SPORENWIRKER, SPORENWIRKER]));
  rows.push(measure('Morla', start, level, [PILZMUTTER_MORLA]));
  rows.push(measure('Morla ohne Unterbrecher', () => makeGroup(WITHOUT_INTERRUPT, level), level, [PILZMUTTER_MORLA]));
}
console.table(rows);

// Dungeon 2: Der Flüsterwald (offen, sobald Morla einmal lag; Level 5–10).
const forestRows = [];
for (const level of [5, 6, 7, 8, 10]) {
  const start = (): Hero[] => makeGroup(START_GROUP, level);
  forestRows.push(measure('3 Wurzelwichtel', start, level, [WURZELWICHTEL, WURZELWICHTEL, WURZELWICHTEL]));
  forestRows.push(measure('2 Dornenhexen', start, level, [DORNENHEXE, DORNENHEXE]));
  forestRows.push(measure('Weidenmann', start, level, [WEIDENMANN]));
}
console.table(forestRows);

// Raid: Startgruppe + 5 Gast-Spieler gegen die Sturmzwillinge, mit dem Item-Level aus `npm run messung:saison`
// (Ende Woche 1, 2, 3, 4). Gäste haben dasselbe Level und Item-Level, aber nur 70 % Stärke und keinen Konter.
const raidRows = [];
const guestIds = RAID_GUESTS.map((_, index) => `gast-${index}`);
for (const [level, itemLevel] of [[6, 2], [8, 5], [10, 7], [12, 9]] as const) {
  const raid = (): Hero[] => [...makeGroup(START_GROUP, level, itemLevel), ...makeGroup(RAID_GUESTS, level, itemLevel, 'gast')];
  raidRows.push(measure(`Zwillinge (iLvl ${itemLevel})`, raid, level, [BLITZ, DONNER], { guestIds }));
  raidRows.push(measure(`  … Vorsichtig`, raid, level, [BLITZ, DONNER], { guestIds, tactic: CAREFUL }));
  raidRows.push(measure(`  … Alles rein`, raid, level, [BLITZ, DONNER], { guestIds, tactic: ALL_IN }));
  raidRows.push(measure(`  … Einer nach dem anderen`, raid, level, [BLITZ, DONNER], { guestIds, tactic: ONE_BY_ONE }));
}
console.table(raidRows);

// Raid-Boss 2: Mutter Nebelmotte mit zwei Nebelfaltern (nach den Zwillingen; Woche 3–6).
const MOTH = [NEBELFALTER, NEBELMOTTE, NEBELFALTER];
const mothRows = [];
for (const [level, itemLevel] of [[10, 7], [12, 9], [13, 11], [14, 13]] as const) {
  const raid = (): Hero[] => [...makeGroup(START_GROUP, level, itemLevel), ...makeGroup(RAID_GUESTS, level, itemLevel, 'gast')];
  mothRows.push(measure(`Nebelmotte (iLvl ${itemLevel})`, raid, level, MOTH, { guestIds }));
  mothRows.push(measure(`  … Vorsichtig`, raid, level, MOTH, { guestIds, tactic: CAREFUL }));
  mothRows.push(measure(`  … Laternen anzünden`, raid, level, MOTH, { guestIds, tactic: LANTERNS }));
}
console.table(mothRows);

// Mess-Werkzeug: lässt die Startgruppe viele Kämpfe gegen die Moosgrotte bestreiten
// und zeigt Siegchance, Dauer und Konter in einer Tabelle.
// Aufruf: npm run messung:kampf
//
// Damit lässt sich prüfen, ob sich der Kampf richtig anfühlt:
// stärker = öfter gewinnen, Konter = viel leichter, ohne Konter = deutlich schwerer.

import { Random } from '../src/core/Random';
import type { ClassId, EnemyData, Item } from '../src/core/types';
import { PILZLING, PILZMUTTER_MORLA, SPORENWIRKER } from '../src/data/enemies';
import { Hero } from '../src/systems/Hero';
import { simulateBattle } from '../src/systems/combat/CombatSimulator';

const FIGHTS = 200;
const START_GROUP: ClassId[] = ['guardian', 'priestess', 'rogue', 'rogue', 'mage'];
const WITHOUT_INTERRUPT: ClassId[] = ['bearwarden', 'priestess', 'berserker', 'mage', 'huntress'];

// Baut eine Gruppe auf einem Level, jeder Held mit 3 grünen Items (Item-Level = 2 × Level).
function makeGroup(classIds: ClassId[], level: number): Hero[] {
  return classIds.map((classId, index) => {
    const hero = new Hero({ id: `held-${index}`, name: `Held ${index}`, classId, rarity: 'green' });
    while (hero.getLevel() < level) hero.addXp(hero.getXpToNextLevel());
    if (level > 1) {
      for (const slot of ['weapon', 'armor', 'trinket'] as const) {
        const item: Item = { id: `${slot}-${index}`, slot, rarity: 'green', itemLevel: level * 2, extraStats: [] };
        hero.equip(item);
      }
    }
    return hero;
  });
}

// Misst eine Begegnung und gibt eine Tabellenzeile zurück.
function measure(label: string, classIds: ClassId[], level: number, enemies: EnemyData[]): Record<string, string | number> {
  let wins = 0, rounds = 0, survivors = 0, countered = 0, hit = 0, bossLeft = 0;
  for (let seed = 1; seed <= FIGHTS; seed++) {
    const result = simulateBattle(makeGroup(classIds, level), enemies, new Random(seed));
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
  rows.push(measure('3 Pilzlinge', START_GROUP, level, [PILZLING, PILZLING, PILZLING]));
  rows.push(measure('2 Sporenwirker', START_GROUP, level, [SPORENWIRKER, SPORENWIRKER]));
  rows.push(measure('Morla', START_GROUP, level, [PILZMUTTER_MORLA]));
  rows.push(measure('Morla ohne Unterbrecher', WITHOUT_INTERRUPT, level, [PILZMUTTER_MORLA]));
}
console.table(rows);

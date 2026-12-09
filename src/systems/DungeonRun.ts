// DungeonRun: ein Dungeon-Lauf (KONZEPT.md, Abschnitt 6).
// Eine Gruppe kämpft die Begegnungen eines Dungeons der Reihe nach (Trash, dann Boss).
// Der Lauf endet mit dem ersten verlorenen Kampf. Die Helden selbst werden nicht verändert:
// EP und Beute vergibt später der Tag-Ablauf.

import type { Random } from '../core/Random';
import type { BattleResult, DungeonData, DungeonRunResult } from '../core/types';
import type { Hero } from './Hero';
import { simulateBattle } from './combat/CombatSimulator';

// Spielt alle Begegnungen der Reihe nach durch und liefert das Ergebnis des Laufs.
export function runDungeon(heroes: readonly Hero[], dungeon: DungeonData, random: Random): DungeonRunResult {
  const battles: BattleResult[] = [];
  let encountersWon = 0;
  let bossDefeated = false;
  let bossHealthPercent = 100;

  // Die letzte Begegnung ist der Boss.
  const lastIndex = dungeon.encounters.length - 1;

  for (const [index, encounter] of dungeon.encounters.entries()) {
    // Jeder Kampf beginnt mit vollem Leben, das übernimmt simulateBattle.
    const battle = simulateBattle(heroes, encounter, random);
    battles.push(battle);

    // Ein verlorener Kampf beendet den Lauf sofort.
    if (!battle.won) {
      // War es der Boss-Kampf, übernehmen wir sein übriges Leben.
      if (index === lastIndex) {
        bossHealthPercent = battle.bossHealthPercent;
      }
      break;
    }

    encountersWon += 1;

    // Der Boss ist gefallen: Lauf vollständig geschafft.
    if (index === lastIndex) {
      bossDefeated = true;
      bossHealthPercent = 0;
    }
  }

  // EP für jede gewonnene Begegnung, beim Boss-Kill zusätzlich der Bonus.
  const xpPerHero = encountersWon * dungeon.xpPerEncounter + (bossDefeated ? dungeon.xpBossBonus : 0);

  return {
    dungeonId: dungeon.id,
    battles,
    encountersWon,
    bossDefeated,
    bossHealthPercent,
    xpPerHero,
  };
}
